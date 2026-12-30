import BottomSheet from '@expo/ui/community/bottom-sheet';
import { useRef, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useStyles } from '@/styles';

type Props = { title: string; saveLabel?: string; error: string; onSave: () => void; onClose: () => void; children: ReactNode };

export function Dialog({ title, saveLabel = 'Save', error, onSave, onClose, children }: Props) {
  const { styles } = useStyles();
  const sheet = useRef<BottomSheet>(null);

  return (
    <BottomSheet ref={sheet} enablePanDownToClose onClose={onClose}>
      <View style={styles.pageContent}>
        <Text style={styles.title}>{title}</Text>
        {children}
        {!!error && <Text style={styles.error}>{error}</Text>}
        <View style={styles.row}>
          <Button label="Cancel" variant="outlined" style={{ flex: 1 }} onPress={() => sheet.current?.close()} />
          <Button label={saveLabel} style={{ flex: 1 }} onPress={onSave} />
        </View>
      </View>
    </BottomSheet>
  );
}
