import { Host, Switch } from '@expo/ui';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Choice } from '@/components/Choice';
import { EntryActions } from '@/components/EntryActions';
import { PeriodChoice } from '@/components/PeriodChoice';
import { CHART_TYPES, isChart, WIDGET_TYPES, type Widget, type WidgetType } from '@/glance';
import { changeWidget, removeWidget } from '@/settings';
import { useStyles } from '@/styles';

const DAILY_AVERAGE = 'Daily average of the days you logged. Today only counts if no other day is logged.';
const PERIOD_TEXTS: Record<WidgetType, string> = {
  food: DAILY_AVERAGE,
  water: DAILY_AVERAGE,
  workout: 'Total of the period.',
  weight: 'Average of the weights you logged.',
};

type Props = { widget: Widget; actions: ReactNode };

export function WidgetSettings({ widget, actions }: Props) {
  const { styles } = useStyles();
  const { type, days, shown } = widget;
  const title = type === 'exerciseChart' ? `${shown[1]} chart` : isChart(type) ? CHART_TYPES[type].title : WIDGET_TYPES[type].title;

  const changeDays = (value: number) => changeWidget({ ...widget, days: value });
  const toggle = (key: string) => changeWidget({ ...widget, shown: shown.includes(key) ? shown.filter((other) => other !== key) : [...shown, key] });

  return (
    <EntryActions name={title} onDelete={() => removeWidget(widget.id)}>
      {(buttons) => (
        <View style={[styles.card, { gap: 16 }]}>
          <View style={styles.row}>
            <Text style={[styles.heading, { flex: 1 }]}>{title}</Text>
            {actions}
            {buttons}
          </View>
          {isChart(type) ? (
            <PeriodChoice periods={CHART_TYPES[type].periods} value={days} onChange={changeDays} />
          ) : (
            <WidgetData type={type} days={days} shown={shown} onChangeDays={changeDays} onToggle={toggle} />
          )}
        </View>
      )}
    </EntryActions>
  );
}

type DataProps = { type: WidgetType; days: number; shown: string[]; onChangeDays: (days: number) => void; onToggle: (key: string) => void };

function WidgetData({ type, days, shown, onChangeDays, onToggle }: DataProps) {
  const { styles } = useStyles();
  const { oneDay, data } = WIDGET_TYPES[type];

  return (
    <>
      <Choice
        options={[
          { value: 1, label: oneDay },
          { value: 7, label: '7 days' },
          { value: 30, label: '30 days' },
        ]}
        value={days}
        onChange={onChangeDays}
      />
      {days > 1 && <Text style={styles.muted}>{PERIOD_TEXTS[type]}</Text>}
      {data(days).map(({ key, label }) => (
        <Host key={key} matchContents={{ vertical: true }}>
          <Switch label={label} value={shown.includes(key)} onValueChange={() => onToggle(key)} />
        </Host>
      ))}
    </>
  );
}
