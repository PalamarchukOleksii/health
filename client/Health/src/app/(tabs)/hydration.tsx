import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { getGoals } from '@/api/goals';
import { deleteWater, getWater, trackWater, updateWater, type WaterIntake } from '@/api/water';
import { AmountDialog } from '@/components/AmountDialog';
import { DayScreen } from '@/components/DayScreen';
import { EntryRow } from '@/components/EntryRow';
import { useQuickWater } from '@/quickWater';
import { useStyles } from '@/styles';
import { useDay } from '@/useDay';
import { useLoad } from '@/useLoad';

const NO_WATER: WaterIntake[] = [];

const formatTime = (utc: string) => new Date(utc).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Hydration() {
  const { colors, styles } = useStyles();
  const { daysAgo, goTo, data: entries, error, setError, run, refresh } = useDay(getWater, NO_WATER);
  const goal = useLoad(getGoals).data?.waterMl;
  const quickAmounts = useQuickWater();
  const [amount, setAmount] = useState('');
  const [editing, setEditing] = useState<WaterIntake>();

  const total = entries.reduce((sum, entry) => sum + entry.amountMl, 0);

  const edit = (entry?: WaterIntake) => {
    setEditing(entry);
    setError('');
  };

  return (
    <DayScreen title="Hydration" icon={{ ios: 'drop.fill', android: 'water_drop', web: 'water_drop' }} total={total} goal={goal} unit="ml" daysAgo={daysAgo} goTo={goTo} refresh={refresh}>
      {daysAgo === 0 && (
        <>
          <View style={[styles.row, { flexWrap: 'wrap' }]}>
            {quickAmounts.map((ml) => (
              <Pressable key={ml} style={[styles.chip, { flexBasis: '28%' }]} accessibilityRole="button" onPress={() => run(trackWater(ml))}>
                <Text style={styles.chipText}>+{ml} ml</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.row}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholderTextColor={colors.placeholder} placeholder="Amount in ml" value={amount} onChangeText={setAmount} keyboardType="number-pad" />
            <Pressable style={styles.button} accessibilityRole="button" onPress={() => run(trackWater(Number(amount)), () => setAmount(''))}>
              <Text style={styles.buttonText}>Add</Text>
            </Pressable>
          </View>
        </>
      )}
      {!!error && !editing && <Text style={styles.error}>{error}</Text>}
      <View style={styles.list}>
        {entries.map((entry) => (
          <EntryRow key={entry.id} title={`${entry.amountMl.toLocaleString()} ml`} detail={formatTime(entry.recordedAtUtc)} onEdit={() => edit(entry)} onDelete={() => run(deleteWater(entry.id))} />
        ))}
      </View>
      {editing && (
        <AmountDialog title="Edit water" label="Amount in ml" initial={editing.amountMl} error={error} onSave={(ml) => run(updateWater(editing.id, ml), () => edit())} onClose={() => edit()} />
      )}
    </DayScreen>
  );
}
