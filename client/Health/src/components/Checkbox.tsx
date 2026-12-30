import { SymbolView } from 'expo-symbols';
import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';

import { useStyles } from '@/styles';

type Props = { label: string; hideLabel?: boolean; checked: boolean; onChange: () => void; style?: StyleProp<ViewStyle> };

export function Checkbox({ label, hideLabel, checked, onChange, style }: Props) {
  const { colors, styles } = useStyles();

  return (
    <Pressable style={style} accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked }} hitSlop={8} onPress={onChange}>
      {!hideLabel && <Text style={styles.text}>{label}</Text>}
      <SymbolView
        name={checked ? { ios: 'checkmark.square.fill', android: 'check_box', web: 'check_box' } : { ios: 'square', android: 'check_box_outline_blank', web: 'check_box_outline_blank' }}
        tintColor={checked ? colors.primary : colors.placeholder}
      />
    </Pressable>
  );
}
