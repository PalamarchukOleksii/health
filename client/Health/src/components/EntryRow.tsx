import { SymbolView } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';

import { useStyles } from '@/styles';

type Props = { title: string; detail?: string; onEdit?: () => void; onDelete?: () => void };

export function EntryRow({ title, detail, onEdit, onDelete }: Props) {
  const { colors, styles } = useStyles();

  return (
    <View style={[styles.card, styles.row]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.text}>{title}</Text>
        {!!detail && <Text style={styles.muted}>{detail}</Text>}
      </View>
      {onEdit && (
        <Pressable accessibilityRole="button" accessibilityLabel="Edit" hitSlop={12} onPress={onEdit}>
          <SymbolView name={{ ios: 'pencil', android: 'edit', web: 'edit' }} tintColor={colors.placeholder} />
        </Pressable>
      )}
      {onDelete && (
        <Pressable accessibilityRole="button" accessibilityLabel="Delete" hitSlop={12} onPress={onDelete}>
          <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} tintColor={colors.placeholder} />
        </Pressable>
      )}
    </View>
  );
}
