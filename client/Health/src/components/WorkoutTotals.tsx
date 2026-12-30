import { Text, View } from 'react-native';

import type { SetTotals } from '@/api/workouts';
import { useStyles } from '@/styles';

const TOTALS = [
  { key: 'sets', label: 'Sets' },
  { key: 'reps', label: 'Reps' },
  { key: 'weightKg', label: 'Total kg' },
] as const;

type Props = { totals: SetTotals; shown?: string[]; hero?: boolean };

export function WorkoutTotals({ totals, shown, hero }: Props) {
  const { colors, styles } = useStyles();

  return (
    <View style={styles.row}>
      {TOTALS.filter(({ key }) => !shown || shown.includes(key)).map(({ key, label }) => (
        <View key={key} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[styles.heading, hero && { color: colors.onHighlight }]}>{totals[key].toLocaleString()}</Text>
          <Text style={hero ? styles.heroText : styles.muted}>{label}</Text>
        </View>
      ))}
    </View>
  );
}
