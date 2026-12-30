import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Text, View } from 'react-native';

import { ProgressCircle } from '@/components/ProgressCircle';
import { useStyles } from '@/styles';

type Props = { icon: SymbolViewProps['name']; total: number; goal?: number | null; digits?: number; unit: string; size: number };

export function Metric({ icon, total, goal, digits = 0, unit, size }: Props) {
  const { colors, styles } = useStyles();

  const amount = (
    <>
      <SymbolView name={icon} size={32} tintColor={colors.onHighlight} />
      <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit>
        {total.toLocaleString([], { maximumFractionDigits: digits })}
      </Text>
    </>
  );

  if (!goal) {
    return (
      <View style={[styles.row, { justifyContent: 'center', gap: 8 }]}>
        {amount}
        <Text style={styles.heroText}>{unit}</Text>
      </View>
    );
  }

  return (
    <View style={{ alignItems: 'center' }}>
      <ProgressCircle value={total} goal={goal} size={size}>
        {amount}
        <Text style={styles.heroText}>
          of {goal.toLocaleString()} {unit}
        </Text>
      </ProgressCircle>
    </View>
  );
}
