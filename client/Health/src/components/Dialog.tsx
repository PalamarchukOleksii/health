import type { ReactNode } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';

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
            <Pressable style={styles.chip} accessibilityRole="button" onPress={onClose}>
              <Text style={styles.chipText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.button, { flex: 1 }]} accessibilityRole="button" onPress={onSave}>
              <Text style={styles.buttonText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
