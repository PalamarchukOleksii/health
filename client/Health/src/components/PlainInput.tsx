import { Host, TextInput, type TextInputProps, type TextInputRef } from '@expo/ui';
import { useRef } from 'react';
import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';

import { useStyles } from '@/styles';
import { useTextState } from '@/useTextState';

export type InputProps = Pick<TextInputProps, 'placeholder' | 'accessibilityLabel' | 'autoFocus' | 'selectTextOnFocus' | 'secureTextEntry' | 'autoCapitalize'> & {
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'url' | 'number-pad' | 'decimal-pad';
  label?: string;
  unit?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PlainInput({ value, onChangeText, label, unit, compact, style, ...props }: InputProps) {
  const { colors, styles } = useStyles();
  const field = useRef<TextInputRef>(null);
  const { state, change } = useTextState(value, onChangeText, props.keyboardType === 'number-pad');

  return (
    <Pressable accessible={false} style={[styles.input, compact && styles.inputCompact, style]} onPress={() => field.current?.focus()}>
      <Host matchContents={{ vertical: true }} style={{ flex: 1 }}>
        <TextInput
          ref={field}
          value={state}
          onChangeText={change}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          autoCorrect={props.autoCapitalize !== 'none'}
          textAlign={compact ? 'center' : undefined}
          textStyle={{ fontSize: 16, color: colors.text }}
          {...props}
        />
      </Host>
      {!!unit && <Text style={styles.muted}>{unit}</Text>}
    </Pressable>
  );
}
