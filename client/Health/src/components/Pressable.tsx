import { Platform, Pressable as BasePressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };

// Shows touches the way the phone does: a ripple on Android, fading on iOS.
export function Pressable({ style, ...props }: Props) {
  return (
    <BasePressable
      android_ripple={style ? { foreground: true } : { borderless: true }}
      style={({ pressed }) => [style, !!style && { overflow: 'hidden' }, pressed && Platform.OS === 'ios' && { opacity: 0.6 }]}
      {...props}
    />
  );
}
