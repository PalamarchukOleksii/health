import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

export const FOLD_MS = 200;

type Props = { open: boolean; gap?: number; children: ReactNode };

export function Fold({ open, gap = 8, children }: Props) {
  const height = useSharedValue(0);
  const visible = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    visible.set(withTiming(open ? 1 : 0, { duration: FOLD_MS }));
  }, [open, visible]);

  const folding = useAnimatedStyle(() => ({
    height: visible.get() === 1 ? 'auto' : height.get() * visible.get(),
    opacity: visible.get(),
    marginBottom: -gap * (1 - visible.get()),
  }));

  return (
    <Animated.View style={[{ overflow: 'hidden' }, folding]} accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}>
      <View onLayout={({ nativeEvent }) => height.set(nativeEvent.layout.height)}>{children}</View>
    </Animated.View>
  );
}
