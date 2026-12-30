import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { EntryActions } from '@/components/EntryActions';
import { useStyles } from '@/styles';

// Inside a group the group rounds the corners, a long list has to say which rows are first and last.
type Props = { title: string; detail?: string; action?: ReactNode; onEdit?: () => void; onDelete?: () => unknown; isFirst?: boolean; isLast?: boolean };

export function EntryRow({ title, detail, action, onEdit, onDelete, isFirst, isLast }: Props) {
  const { styles } = useStyles();

  return (
    <EntryActions name={title} gap={2} onEdit={onEdit} onDelete={onDelete}>
      {(buttons) => (
        <View style={[styles.groupRow, styles.row, isFirst && styles.groupTop, isLast && styles.groupBottom]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.text}>{title}</Text>
            {!!detail && <Text style={styles.muted}>{detail}</Text>}
          </View>
          {action}
          {buttons}
        </View>
      )}
    </EntryActions>
  );
}
