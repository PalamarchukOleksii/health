import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { ChartData } from '@/api/charts';
import { chartTicks, type Point } from '@/chart';
import { daysBefore, daysSince } from '@/day';
import { useStyles } from '@/styles';

const HEIGHT = 160;
const DOT = 8;

const shortDate = (date: Date) => date.toLocaleDateString([], { day: 'numeric', month: 'short' });
const fullDate = (date: Date) => date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

// With days it has a bar for each of them, otherwise a line from the first point to the last one.
export function Chart({ title, points, days, unit, digits = 0, goals = [] }: ChartData) {
  const { colors, styles } = useStyles();
  const [width, setWidth] = useState(0);
  const [selectedTime, setSelectedTime] = useState<number>();

  const format = (value: number) => value.toLocaleString([], { maximumFractionDigits: digits });

  if (points.length === 0) {
    return (
      <View style={[styles.card, styles.list]}>
        <Text style={styles.heading}>{title}</Text>
        <Text style={styles.muted}>Nothing logged in this period.</Text>
      </View>
    );
  }

  const [start, end] = [points[0].date.getTime(), points.at(-1)!.date.getTime()];
  // From 0 at the left edge to 1 at the right one.
  const position = (date: Date) => Math.min(1, Math.max(0, days ? (days - daysSince(date) - 1) / days : (date.getTime() - start) / (end - start || 1)));
  const goalLines = goals.flatMap(({ from, value }, index) => {
    const next = goals.at(index + 1);
    const [left, right] = [position(from), next ? position(next.from) : 1];
    return value && right > left ? [{ value, left, right }] : [];
  });

  const values = points.map(({ value }) => value);
  const goalValues = goalLines.map(({ value }) => value);
  const ticks = chartTicks(days ? 0 : Math.min(...values, ...goalValues), Math.max(...values, days ? 10 : -Infinity, ...goalValues));
  const [low, high] = [ticks[0], ticks.at(-1)!];
  const y = (value: number) => HEIGHT * (1 - (value - low) / (high - low));

  const slot = days ? width / days : 0;
  const x = ({ date }: Point) => {
    if (days) return (days - daysSince(date) - 0.5) * slot;
    if (start === end) return width / 2;
    return DOT / 2 + ((date.getTime() - start) / (end - start)) * (width - DOT);
  };

  const selected = points.find(({ date }) => date.getTime() === selectedTime) ?? points.at(-1)!;
  const goal = goals.filter(({ from }) => from <= selected.date).at(-1)?.value;
  const select = (touched: number) => {
    const nearest = points.reduce((best, point) => (Math.abs(x(point) - touched) < Math.abs(x(best) - touched) ? point : best));
    setSelectedTime(nearest.date.getTime());
  };

  const barWidth = Math.max(1, Math.min(24, slot - (slot > 6 ? 2 : 1)));

  return (
    <View style={[styles.card, styles.list]}>
      <View style={styles.row}>
        <Text style={styles.heading}>{title}</Text>
        {!!goal && (
          <Text style={styles.muted}>
            Goal {format(goal)} {unit}
          </Text>
        )}
      </View>
      <View style={styles.row}>
        <Text style={styles.text}>
          {format(selected.value)} {unit}
        </Text>
        <Text style={styles.muted}>{fullDate(selected.date)}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 8 }}>
        <Pressable
          style={{ flex: 1, height: HEIGHT }}
          accessibilityLabel={`${title} chart, from ${format(Math.min(...values))} to ${format(Math.max(...values))} ${unit}`}
          onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
          onPress={({ nativeEvent }) => select(nativeEvent.locationX)}>
          <View style={{ flex: 1 }} pointerEvents="none">
            {ticks.map((tick) => (
              <View key={tick} style={[styles.chartGrid, { top: y(tick) }]} />
            ))}
            {!days && width > 0 && <View style={[styles.chartCursor, { left: x(selected) }]} />}
            {width > 0 && points.map((point, index) => {
              const [left, top] = [x(point), y(point.value)];
              if (days) {
                return (
                  <View
                    key={index}
                    style={[styles.chartBar, { left: left - barWidth / 2, top, width: barWidth, borderTopLeftRadius: Math.min(4, barWidth / 2), borderTopRightRadius: Math.min(4, barWidth / 2), opacity: point === selected ? 1 : 0.5 }]}
                  />
                );
              }
              if (index === 0) return null;
              const [fromLeft, fromTop] = [x(points[index - 1]), y(points[index - 1].value)];
              const length = Math.hypot(left - fromLeft, top - fromTop);
              return (
                <View
                  key={index}
                  style={[styles.chartLine, { left: (left + fromLeft - length) / 2, top: (top + fromTop) / 2 - 1, width: length, transform: [{ rotate: `${Math.atan2(top - fromTop, left - fromLeft)}rad` }] }]}
                />
              );
            })}
            {goalLines.map(({ value, left, right }) => (
              <View key={left} style={[styles.chartGoal, { top: y(value) - 1, left: `${left * 100}%`, right: `${(1 - right) * 100}%` }]} />
            ))}
            {!days && width > 0 && <View style={[styles.chartDot, { width: DOT + 4, height: DOT + 4, left: x(selected) - DOT / 2 - 2, top: y(selected.value) - DOT / 2 - 2 }]} />}
          </View>
        </Pressable>
        <View>
          <Text style={[styles.chartLabel, { opacity: 0 }]}>{ticks.map(format).reduce((a, b) => (b.length > a.length ? b : a))}</Text>
          {ticks.map((tick) => (
            <Text key={tick} style={[styles.chartLabel, { position: 'absolute', right: 0, top: y(tick) - 8 }]}>
              {format(tick)}
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.muted}>{shortDate(days ? daysBefore(days - 1) : points[0].date)}</Text>
        {(!!days || start !== end) && <Text style={styles.muted}>{shortDate(days ? daysBefore(0) : points.at(-1)!.date)}</Text>}
      </View>
    </View>
  );
}
