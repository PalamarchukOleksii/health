import { Text, View } from 'react-native';

import type { Nutrition } from '@/api/diary';
import { NUTRIENTS, type Goals } from '@/api/goals';
import { ProgressCircle } from '@/components/ProgressCircle';
import { useStyles } from '@/styles';

type Props = { total: Nutrition; goals?: Goals; shown?: string[] };

export function Nutrients({ total, goals, shown }: Props) {
  const { styles } = useStyles();

  return (
    <View style={[styles.row, { alignItems: 'flex-end' }]}>
      {NUTRIENTS.filter(({ key }) => !shown || shown.includes(key)).map(({ key, label }) => (
        <View key={key} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
          <ProgressCircle value={total[key]} goal={goals?.[key]} size={72}>
            <Text style={[styles.heroText, { fontWeight: '600' }]}>{Math.round(total[key])} g</Text>
          </ProgressCircle>
          <Text style={styles.heroText}>{label}</Text>
          {!!goals?.[key] && <Text style={styles.heroText}>of {goals[key]} g</Text>}
        </View>
      ))}
    </View>
  );
}
