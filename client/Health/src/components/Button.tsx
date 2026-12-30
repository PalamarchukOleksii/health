import { Host, Button as NativeButton, Text } from '@expo/ui';
import type { StyleProp, ViewStyle } from 'react-native';

import { useStyles } from '@/styles';

type Props = { label: string; onPress: () => void; variant?: 'filled' | 'outlined' | 'text'; destructive?: boolean; compact?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> };

// Takes the full width, or only what the label needs when compact.
export function Button({ label, onPress, variant = 'filled', destructive, compact, disabled, style }: Props) {
  const { colors } = useStyles();

  return (
    <Host matchContents={compact ? true : { vertical: true }} style={style}>
      <NativeButton label={label} onPress={onPress} variant={variant} disabled={disabled} style={compact ? undefined : { width: '100%' }}>
        {/* iOS does not color a text button. */}
        {variant === 'text' ? <Text textStyle={{ color: destructive ? colors.error : colors.primary }}>{label}</Text> : undefined}
      </NativeButton>
    </Host>
  );
}
