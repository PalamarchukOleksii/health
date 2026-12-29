import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import type { SetInput } from '@/api/workouts';
import { Dialog } from '@/components/Dialog';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

type Props = { title: string; initial?: SetInput; error: string; onSave: (set: SetInput) => void; onClose: () => void };

export function SetDialog({ title, initial, error, onSave, onClose }: Props) {
  const { styles } = useStyles();
  const [weight, setWeight] = useState(initial ? String(initial.weightKg) : '');
  const [reps, setReps] = useState(initial ? String(initial.reps) : '');

  return (
    <Dialog title={title} error={error} onSave={() => onSave({ weightKg: toNumber(weight), reps: Number(reps) })} onClose={onClose}>
      <View style={styles.row}>
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.muted}>Weight, kg</Text>
          <TextInput style={styles.input} accessibilityLabel="Weight in kilograms" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" autoFocus />
        </View>
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.muted}>Reps</Text>
          <TextInput style={styles.input} accessibilityLabel="Reps" value={reps} onChangeText={setReps} keyboardType="number-pad" />
        </View>
      </View>
    </Dialog>
  );
}
