import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Fold } from '@/components/Fold';
import { Pressable } from '@/components/Pressable';
import { useStyles } from '@/styles';

export type ExerciseActions = { position: number; count: number; onMove?: (to: number) => void; onRemove?: () => void; onShowProgress?: () => void };
type Props = ExerciseActions & { name: string; hasSets: boolean; children: ReactNode };

export function ExerciseCard({ name, position, count, onMove, onRemove, onShowProgress, hasSets, children }: Props) {
  const { colors, styles } = useStyles();

  return (
    <View style={[styles.card, styles.list]}>
      <View style={styles.row}>
        <Text style={[styles.heading, { flex: 1 }]}>{name}</Text>
        {onShowProgress && (
          <Pressable accessibilityRole="button" accessibilityLabel={`${name} progress`} hitSlop={8} onPress={onShowProgress}>
            <SymbolView name={{ ios: 'chart.line.uptrend.xyaxis', android: 'show_chart', web: 'show_chart' }} tintColor={colors.placeholder} />
          </Pressable>
        )}
        {onRemove && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${name}`} hitSlop={8} onPress={onRemove}>
            <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} tintColor={colors.placeholder} />
          </Pressable>
        )}
        {onMove && position > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Move ${name} up`} hitSlop={8} onPress={() => onMove(position - 1)}>
            <SymbolView name={{ ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' }} tintColor={colors.placeholder} />
          </Pressable>
        )}
        {onMove && position < count - 1 && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Move ${name} down`} hitSlop={8} onPress={() => onMove(position + 1)}>
            <SymbolView name={{ ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' }} tintColor={colors.placeholder} />
          </Pressable>
        )}
      </View>
      <Fold open={hasSets}>
        <View style={[styles.setRow, { paddingHorizontal: 8 }]}>
          <Text style={[styles.muted, styles.setType]}>Set</Text>
          <Text style={[styles.muted, styles.setLabel]}>kg</Text>
          <Text style={[styles.muted, styles.setLabel]}>Reps</Text>
          <Text style={[styles.muted, styles.setFailure]}>Failure</Text>
        </View>
      </Fold>
      {children}
    </View>
  );
}
