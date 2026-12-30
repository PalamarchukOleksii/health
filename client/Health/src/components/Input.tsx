import { Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { useStyles } from '@/styles';

type Props = Omit<TextInputProps, 'style'> & { unit?: string; compact?: boolean; style?: StyleProp<ViewStyle> };

export function Input({ unit, compact, style, ...props }: Props) {
  const { colors, styles } = useStyles();

  return (
    <View style={[styles.input, compact && styles.inputCompact, style]}>
      <TextInput style={[styles.inputText, compact && styles.inputTextCompact]} placeholderTextColor={colors.placeholder} {...props} />
      {!!unit && <Text style={styles.muted}>{unit}</Text>}
    </View>
  );
}
