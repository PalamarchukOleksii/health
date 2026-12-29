import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useStyles } from '@/styles';

type Props = { value: number; goal?: number | null; size: number; children: ReactNode };

// Without a goal it is only the content.
export function ProgressCircle({ value, goal, size, children }: Props) {
  const { colors, styles } = useStyles();
  if (!goal) return <View style={[styles.circle, { width: size }]}>{children}</View>;

  const thickness = size / 12;
  const radius = size / 2;
  const angle = Math.min(value / goal, 1) * 360;

  // Each half shows a half ring that turns into view, first the right one and then the left one.
  const half = (side: 'left' | 'right', turned: number) => (
    <View style={[styles.circleHalf, { [side]: 0, width: radius }]}>
      <View style={{ position: 'absolute', [side]: 0, width: size, height: size, transform: [{ rotate: `${turned - 180}deg` }] }}>
        <View style={[styles.circleHalf, { [side]: 0, width: radius }]}>
          <View style={{ position: 'absolute', [side]: 0, width: size, height: size, borderWidth: thickness, borderRadius: radius, borderColor: colors.onHighlight }} />
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.circle, { width: size, height: size, paddingHorizontal: thickness * 1.5 }]}>
      <View style={[styles.circleTrack, { borderWidth: thickness, borderRadius: radius }]} />
      {half('right', Math.min(angle, 180))}
      {half('left', Math.max(angle, 180) - 180)}
      {children}
    </View>
  );
}
