import type { ReactNode } from 'react';
import { Modal, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useStyles } from '@/styles';

type Props = { title: string; error: string; onSave: () => void; onClose: () => void; children: ReactNode };

export function Dialog({ title, error, onSave, onClose, children }: Props) {
  const { styles } = useStyles();

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          {children}
          {!!error && <Text style={styles.error}>{error}</Text>}
          <View style={styles.row}>
            <Button label="Cancel" outlined style={{ flex: 1 }} onPress={onClose} />
            <Button label="Save" style={{ flex: 1 }} onPress={onSave} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
