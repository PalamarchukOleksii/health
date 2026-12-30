import { Host, Button as NativeButton } from '@expo/ui';
import type { StyleProp, ViewStyle } from 'react-native';

type Props = { label: string; onPress: () => void; outlined?: boolean; compact?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> };

// Takes the full width, or only what the label needs when compact.
export function Button({ label, onPress, outlined, compact, disabled, style }: Props) {
  return (
    <Host matchContents={compact ? true : { vertical: true }} style={style}>
      <NativeButton label={label} onPress={onPress} variant={outlined ? 'outlined' : 'filled'} disabled={disabled} style={compact ? undefined : { width: '100%' }} />
    </Host>
  );
}
