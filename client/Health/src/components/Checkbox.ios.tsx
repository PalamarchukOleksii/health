import { SymbolView } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { useStyles } from '@/styles';

type Props = { label: string; checked: boolean; onChange: () => void; style?: StyleProp<ViewStyle> };

export function Checkbox({ label, checked, onChange, style }: Props) {
  const { colors } = useStyles();

  return (
    <Pressable style={style} accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked }} hitSlop={8} onPress={onChange}>
      <SymbolView
        name={checked ? { ios: 'checkmark.square.fill', android: 'check_box', web: 'check_box' } : { ios: 'square', android: 'check_box_outline_blank', web: 'check_box_outline_blank' }}
        tintColor={checked ? colors.primary : colors.placeholder}
      />
    </Pressable>
  );
}
