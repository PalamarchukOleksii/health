import { Text, View } from 'react-native';

import type { SetTotals } from '@/api/workouts';
import { useStyles } from '@/styles';

const TOTALS = [
  { key: 'sets', label: 'Sets' },
  { key: 'reps', label: 'Reps' },
  { key: 'weightKg', label: 'Total kg' },
] as const;

type Props = { totals: SetTotals; shown?: string[] };

export function WorkoutTotals({ totals, shown }: Props) {
  const { styles } = useStyles();

  return (
    <View style={styles.row}>
      {TOTALS.filter(({ key }) => !shown || shown.includes(key)).map(({ key, label }) => (
        <View key={key} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.heading}>{totals[key].toLocaleString()}</Text>
          <Text style={styles.muted}>{label}</Text>
        </View>
      ))}
    </View>
  );
}
