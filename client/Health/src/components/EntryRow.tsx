import { Text, View } from 'react-native';

import { EntryActions } from '@/components/EntryActions';
import { useStyles } from '@/styles';

type Props = { title: string; detail?: string; onEdit?: () => void; onDelete?: () => unknown };

export function EntryRow({ title, detail, onEdit, onDelete }: Props) {
  const { styles } = useStyles();

  return (
    <EntryActions name={title} onEdit={onEdit} onDelete={onDelete}>
      {(buttons) => (
        <View style={[styles.card, styles.row]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.text}>{title}</Text>
            {!!detail && <Text style={styles.muted}>{detail}</Text>}
          </View>
          {buttons}
        </View>
      )}
    </EntryActions>
  );
}
