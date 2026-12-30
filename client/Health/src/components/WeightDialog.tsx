import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { weightDate, type WeightInput } from '@/api/weight';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { Input } from '@/components/Input';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

type Props = { title: string; initial?: WeightInput; error: string; onSave: (weight: WeightInput) => void; onClose: () => void };

export function WeightDialog({ title, initial, error, onSave, onClose }: Props) {
  const { styles } = useStyles();
  const [weight, setWeight] = useState(initial ? String(initial.weightKg) : '');
  const [now] = useState(() => new Date());
  const [date, setDate] = useState(() => (initial ? new Date(initial.recordedAtUtc) : now));
  const [picking, setPicking] = useState(false);

  const recordedAtUtc = date.toISOString();

  const changeDay = (day: Date) => {
    const moved = new Date(date);
    moved.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
    setDate(moved > now ? now : moved);
    setPicking(false);
  };

  return (
    <>
      <Dialog title={title} error={error} onSave={() => onSave({ weightKg: toNumber(weight) || 0, recordedAtUtc })} onClose={onClose}>
        <Input unit="kg" label="Weight" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" autoFocus />
        <View style={styles.row}>
          <Text style={styles.text}>Date</Text>
          {Platform.OS === 'ios' ? (
            <DateTimePicker display="compact" value={date} maximumDate={now} onValueChange={(_, day) => changeDay(day)} />
          ) : (
            <Button compact variant="outlined" label={weightDate({ weightKg: 0, recordedAtUtc })} onPress={() => setPicking(true)} />
          )}
        </View>
      </Dialog>
      {picking && <DateTimePicker style={StyleSheet.absoluteFill} value={date} maximumDate={now} onValueChange={(_, day) => changeDay(day)} onDismiss={() => setPicking(false)} />}
    </>
  );
}
