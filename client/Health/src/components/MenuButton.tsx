import { MenuView } from '@expo/ui/community/menu';
import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import { useStyles } from '@/styles';

type Props = { label: string; options: { value: string; label: string }[]; value: string; title?: string; onChange: (value: string) => void };

export function MenuButton({ label, options, value, title, onChange }: Props) {
  const { colors, styles } = useStyles();
  const text = title ?? options.find((option) => option.value === value)?.label;

  return (
    <MenuView
      actions={options.map((option) => ({ id: option.value, title: option.label, state: option.value === value ? 'on' : 'off' }))}
      onPressAction={({ nativeEvent }) => onChange(nativeEvent.event)}>
      <View accessible accessibilityRole="button" accessibilityLabel={`${label}: ${text}`} style={styles.menuButton}>
        <Text style={styles.menuButtonText}>{text}</Text>
        <SymbolView name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }} size={20} tintColor={colors.onHighlight} />
      </View>
    </MenuView>
  );
}
