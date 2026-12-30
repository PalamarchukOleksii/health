import { Checkbox as NativeCheckbox, Host } from '@expo/ui/jetpack-compose';
import { semantics } from '@expo/ui/jetpack-compose/modifiers';
import { View, type StyleProp, type ViewStyle } from 'react-native';

type Props = { label: string; checked: boolean; onChange: () => void; style?: StyleProp<ViewStyle> };

export function Checkbox({ label, checked, onChange, style }: Props) {
  return (
    <View style={style}>
      <Host matchContents>
        <NativeCheckbox value={checked} onCheckedChange={onChange} modifiers={[semantics({ contentDescription: label })]} />
      </Host>
    </View>
  );
}
