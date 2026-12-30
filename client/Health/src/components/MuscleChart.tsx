import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import type { MuscleChartData } from '@/api/charts';
import { useStyles } from '@/styles';

// Clockwise from the top right corner.
const GROUPS = [
  { name: 'Shoulders', muscles: ['shoulders', 'neck'] },
  { name: 'Arms', muscles: ['biceps', 'triceps', 'forearms'] },
  { name: 'Core', muscles: ['abdominals'] },
  { name: 'Glutes & hams', muscles: ['glutes', 'hamstrings', 'abductors', 'adductors'] },
  { name: 'Calves', muscles: ['calves'] },
  { name: 'Quads', muscles: ['quadriceps'] },
  { name: 'Back', muscles: ['lats', 'middle back', 'lower back', 'traps'] },
  { name: 'Chest', muscles: ['chest'] },
];

const RADIUS = 88;
const SIZE = RADIUS * 2 + 4;
const LABEL_HEIGHT = 32;

const corner = (index: number, radius: number) => {
  const angle = ((index + 0.5) * Math.PI) / 4;
  return { x: Math.sin(angle) * radius, y: -Math.cos(angle) * radius };
};

const polygon = (radius: (index: number) => number, attributes: string) => {
  const points = GROUPS.map((_, index) => corner(index, radius(index))).map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`);
  return `<polygon points="${points.join(' ')}" stroke="#000" stroke-linejoin="round" ${attributes}/>`;
};

export function MuscleChart({ title, muscles }: MuscleChartData) {
  const { colors, styles } = useStyles();
  const total = muscles.reduce((sum, { sets }) => sum + sets, 0);
  const groups = GROUPS.map(({ name, muscles: names }) => ({
    name,
    sets: muscles.reduce((sum, { muscle, sets }) => (names.includes(muscle) ? sum + sets : sum), 0),
  }));
  const most = Math.max(...groups.map(({ sets }) => sets));

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}">`,
    ...[0.25, 0.5, 0.75, 1].map((part) => polygon(() => RADIUS * part, 'fill="none" stroke-opacity="0.25"')),
    polygon((index) => (RADIUS * groups[index].sets) / most, 'fill="#000" fill-opacity="0.3" stroke-width="2"'),
    '</svg>',
  ].join('');

  return (
    <View style={[styles.card, styles.list]}>
      <View style={styles.row}>
        <Text style={styles.heading}>{title}</Text>
        {total > 0 && <Text style={styles.muted}>{total === 1 ? '1 set' : `${total} sets`}</Text>}
      </View>
      {total === 0 ? (
        <Text style={styles.muted}>Nothing logged in this period.</Text>
      ) : (
        <View style={{ alignItems: 'center', paddingVertical: LABEL_HEIGHT }}>
          <View style={{ width: SIZE, height: SIZE }}>
            <Image source={`data:image/svg+xml;base64,${btoa(svg)}`} tintColor={colors.primary as string} style={{ width: SIZE, height: SIZE }} />
            {groups.map(({ name, sets }, index) => {
              const { x, y } = corner(index, RADIUS);
              const isSide = Math.abs(x) > Math.abs(y);
              const width = isSide ? 64 : 88;
              const left = SIZE / 2 + (isSide ? x + (x > 0 ? 6 : -6 - width) : x > 0 ? 2 : -2 - width);
              const top = SIZE / 2 + (isSide ? y - LABEL_HEIGHT / 2 : y + (y > 0 ? 6 : -6 - LABEL_HEIGHT));
              return (
                <View key={name} style={{ position: 'absolute', left, top, width, alignItems: !isSide ? 'center' : x > 0 ? 'flex-start' : 'flex-end' }}>
                  <Text style={[styles.chartLabel, { color: colors.text }]}>{name}</Text>
                  <Text style={styles.chartLabel}>
                    {sets} · {Math.round((sets / total) * 100)}%
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}
