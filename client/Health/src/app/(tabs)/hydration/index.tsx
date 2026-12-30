import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { getGoals } from '@/api/goals';
import { deleteWater, DRINKS, getWater, hydration, trackWater, updateWater, type WaterIntake } from '@/api/water';
import { AmountDialog } from '@/components/AmountDialog';
import { Button } from '@/components/Button';
import { DayScreen } from '@/components/DayScreen';
import { EntryRow } from '@/components/EntryRow';
import { Input } from '@/components/Input';
import { MenuButton } from '@/components/MenuButton';
import { useSettings } from '@/settings';
import { useStyles } from '@/styles';
import { useDay } from '@/useDay';
import { useLoad } from '@/useLoad';

const NO_WATER: WaterIntake[] = [];

const formatTime = (utc: string) => new Date(utc).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const DRINK_OPTIONS = Object.entries(DRINKS).map(([name, percent]) => ({ value: name, label: percent === 100 ? name : `${name}, ${percent}%` }));

function DrinkRow({ drink, onChange }: { drink: string; onChange: (drink: string) => void }) {
  const { styles } = useStyles();

  return (
    <View style={styles.row}>
      <Text style={styles.text}>Drink</Text>
      <MenuButton label="Drink" title={drink} options={DRINK_OPTIONS} value={drink} onChange={onChange} />
    </View>
  );
}

export default function Hydration() {
  const { styles } = useStyles();
  const { daysAgo, goTo, data: entries, error, setError, run, refresh } = useDay(getWater, NO_WATER);
  const goal = useLoad(getGoals).data?.waterMl;
  const { quickWaterMl } = useSettings();
  const [amount, setAmount] = useState('');
  const [drink, setDrink] = useState('Water');
  const [editing, setEditing] = useState<WaterIntake>();

  const total = Math.round(entries.reduce((sum, entry) => sum + hydration(entry), 0));

  const edit = (entry?: WaterIntake) => {
    setEditing(entry);
    setError('');
  };

  const add = (ml: number, done?: () => void) =>
    run(trackWater(drink, ml, daysAgo), () => {
      setDrink('Water');
      done?.();
    });

  return (
    <DayScreen icon={{ ios: 'drop.fill', android: 'water_drop', web: 'water_drop' }} total={total} goal={goal} unit="ml" daysAgo={daysAgo} goTo={goTo} refresh={refresh}>
      <DrinkRow drink={drink} onChange={setDrink} />
      <View style={styles.chips}>
        {quickWaterMl.map((ml) => (
          <Button key={ml} compact variant="outlined" label={`+${ml} ml`} onPress={() => add(ml)} />
        ))}
      </View>
      <View style={styles.row}>
        <Input style={{ flex: 1 }} unit="ml" label="Amount" value={amount} onChangeText={setAmount} keyboardType="number-pad" />
        <Button label="Add" compact onPress={() => add(Number(amount), () => setAmount(''))} />
      </View>
      {!!error && !editing && <Text style={styles.error}>{error}</Text>}
      <Button variant="outlined" label="Water chart" onPress={() => router.push({ pathname: '/progress', params: { type: 'waterChart' } })} />
      <View style={styles.list}>
        {entries.map((entry) => (
          <EntryRow
            key={entry.id}
            title={`${entry.drink} · ${entry.amountMl.toLocaleString()} ml`}
            detail={`${formatTime(entry.recordedAtUtc)}${entry.hydrationPercent === 100 ? '' : ` · counts as ${Math.round(hydration(entry)).toLocaleString()} ml of water`}`}
            onEdit={() => edit(entry)}
            onDelete={() => run(deleteWater(entry.id))}
          />
        ))}
      </View>
      {editing && (
        <AmountDialog
          title="Edit drink"
          unit="ml"
          initial={editing.amountMl}
          action={<DrinkRow drink={editing.drink} onChange={(drink) => setEditing({ ...editing, drink, hydrationPercent: DRINKS[drink] })} />}
          error={error}
          onSave={(ml) => run(updateWater(editing, ml), () => edit())}
          onClose={() => edit()}
        />
      )}
    </DayScreen>
  );
}
