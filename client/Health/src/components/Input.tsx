import { Host, Shape, Text, TextField, type TextFieldProps } from '@expo/ui/jetpack-compose';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';

import { PlainInput, type InputProps } from '@/components/PlainInput';
import { useTextState } from '@/useTextState';

const KEYBOARDS = { 'email-address': 'email', 'number-pad': 'number', 'decimal-pad': 'decimal' } as const;
const RADIUS = 10;

export function Input(props: InputProps) {
  return props.compact ? <PlainInput {...props} /> : <MaterialInput {...props} />;
}

// The Material text field, its label moves up when there is text.
function MaterialInput({ value, onChangeText, label, unit, placeholder, keyboardType, autoFocus, secureTextEntry, autoCapitalize = 'sentences', style }: InputProps) {
  const { state, change } = useTextState(value, onChangeText, keyboardType === 'number-pad');

  return (
    <Host matchContents={{ vertical: true }} style={style}>
      <TextField
        value={state as TextFieldProps['value']}
        onValueChange={change}
        singleLine
        autoFocus={autoFocus}
        visualTransformation={secureTextEntry ? 'password' : 'none'}
        keyboardOptions={{
          keyboardType: secureTextEntry ? 'password' : keyboardType ? KEYBOARDS[keyboardType] : 'text',
          capitalization: secureTextEntry ? 'none' : autoCapitalize,
          autoCorrectEnabled: !secureTextEntry,
        }}
        shape={Shape.RoundedCorner({ cornerRadii: { topStart: RADIUS, topEnd: RADIUS, bottomStart: RADIUS, bottomEnd: RADIUS } })}
        colors={{ focusedIndicatorColor: 'transparent', unfocusedIndicatorColor: 'transparent' }}
        modifiers={[fillMaxWidth()]}>
        {label && (
          <TextField.Label>
            <Text>{label}</Text>
          </TextField.Label>
        )}
        {placeholder && (
          <TextField.Placeholder>
            <Text>{placeholder}</Text>
          </TextField.Placeholder>
        )}
        {/* A suffix would be hidden while the field is empty. */}
        {unit && (
          <TextField.TrailingIcon>
            <Text>{unit}</Text>
          </TextField.TrailingIcon>
        )}
      </TextField>
    </Host>
  );
}
