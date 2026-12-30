import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';

import { Dialog } from '@/components/Dialog';
import { daysBefore } from '@/day';

type Props = { title: string; daysAgo: number; onCopy: (to: Date) => void; onClose: () => void };

// Asks for the day to copy to. It starts with today, or with yesterday when today is copied.
export function CopyDialog({ title, daysAgo, onCopy, onClose }: Props) {
  const [day, setDay] = useState(() => daysBefore(daysAgo === 0 ? 1 : 0));
  const [today] = useState(() => new Date());

  if (Platform.OS === 'android') {
    return <DateTimePicker style={StyleSheet.absoluteFill} value={day} maximumDate={today} positiveButton={{ label: 'Copy' }} onValueChange={(_, date) => onCopy(date)} onDismiss={onClose} />;
  }

  return (
    <Dialog title={title} saveLabel="Copy" error="" onSave={() => onCopy(day)} onClose={onClose}>
      <DateTimePicker display="inline" value={day} maximumDate={today} onValueChange={(_, date) => setDay(date)} />
    </Dialog>
  );
}
