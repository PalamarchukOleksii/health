import { CircularProgressIndicator, Host } from '@expo/ui/jetpack-compose';
import { size as sizeModifier } from '@expo/ui/jetpack-compose/modifiers';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useStyles } from '@/styles';

type Props = { value: number; goal?: number | null; size: number; children: ReactNode };

// Without a goal it is only the content.
export function ProgressCircle({ value, goal, size, children }: Props) {
  const { colors, styles } = useStyles();
  if (!goal) return <View style={[styles.circle, { width: size }]}>{children}</View>;

  const thickness = size / 12;

  return (
    <View style={[styles.circle, { width: size, height: size, paddingHorizontal: thickness * 1.5 }]}>
      <Host style={StyleSheet.absoluteFill} pointerEvents="none">
        <CircularProgressIndicator progress={Math.min(value / goal, 1)} strokeWidth={thickness} color={colors.onHighlight} trackColor={colors.background} modifiers={[sizeModifier(size, size)]} />
      </Host>
      {children}
    </View>
  );
}
