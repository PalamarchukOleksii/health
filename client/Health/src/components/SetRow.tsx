import { MenuView } from '@expo/ui/community/menu';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { SET_TYPES, type SetInput } from '@/api/workouts';
import { Checkbox } from '@/components/Checkbox';
import { EntryActions } from '@/components/EntryActions';
import { Input } from '@/components/Input';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

type Props = { position: number; saved: SetInput; previous?: SetInput; saveDelay?: number; canBeDone?: boolean; onSave: (set: SetInput) => void; onDelete: () => unknown };

export function SetRow({ position, saved, previous, saveDelay = 800, canBeDone, onSave, onDelete }: Props) {
  const { colors, styles } = useStyles();
  const [weight, setWeight] = useState(String(saved.weightKg));
  const [reps, setReps] = useState(String(saved.reps));
  const [type, setType] = useState(saved.type);
  const [toFailure, setToFailure] = useState(saved.toFailure);
  const [isPlanned, setIsPlanned] = useState(saved.isPlanned);
  const pending = useRef<() => void>(undefined);

  const weightKg = toNumber(weight);
  const changed = reps !== '' && (weightKg !== saved.weightKg || Number(reps) !== saved.reps || type !== saved.type || toFailure !== saved.toFailure);

  useEffect(() => {
    pending.current = undefined;
    if (!changed) return;
    const save = () => {
      pending.current = undefined;
      onSave({ weightKg, reps: Number(reps), type, toFailure, isPlanned });
    };
    pending.current = save;
    const timer = setTimeout(() => pending.current?.(), saveDelay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weight, reps, type, toFailure]);

  useEffect(() => () => pending.current?.(), []);

  const remove = () => {
    pending.current = undefined;
    return onDelete();
  };

  const isDone = canBeDone && !isPlanned;

  const toggleDone = () => {
    pending.current = undefined;
    setIsPlanned(!isPlanned);
    onSave({ weightKg, reps: Number(reps), type, toFailure, isPlanned: !isPlanned });
  };

  return (
    <EntryActions name={`set ${position}`} isDone={isDone} onToggleDone={canBeDone ? toggleDone : undefined} onDelete={remove}>
      {(buttons) => (
        <View style={styles.set}>
          <View style={styles.setRow}>
            <View style={[styles.setType, { flexDirection: 'row', alignItems: 'center' }]}>
              <View accessible accessibilityLabel={`Set ${position}${isDone ? ' done' : ''}`} style={[styles.setNumber, canBeDone && styles.setNumberCircle, isDone && styles.setNumberDone]}>
                <Text style={[styles.setNumberText, isDone && { color: colors.onPrimary }]}>{position}</Text>
              </View>
              <MenuView
                actions={SET_TYPES.map((title, index) => ({ id: String(index), title, state: index === type ? 'on' : 'off' }))}
                onPressAction={({ nativeEvent }) => setType(Number(nativeEvent.event))}>
                <View accessibilityLabel={`Set ${position} type: ${SET_TYPES[type]}`} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                  <Text style={styles.chipText}>{SET_TYPES[type][0]}</Text>
                  <SymbolView name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }} size={20} tintColor={colors.primary} />
                </View>
              </MenuView>
            </View>
            <Input compact accessibilityLabel={`Set ${position} weight in kilograms`} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" selectTextOnFocus />
            <Input compact accessibilityLabel={`Set ${position} reps`} value={reps} onChangeText={setReps} keyboardType="number-pad" selectTextOnFocus />
            <Checkbox style={styles.setFailure} label={`Set ${position} to failure`} checked={toFailure} onChange={() => setToFailure(!toFailure)} />
          </View>
          {(previous || buttons) && (
            <View style={styles.row}>
              <Text style={[styles.muted, { flex: 1 }]}>{previous && `Last: ${previous.weightKg} kg × ${previous.reps}`}</Text>
              {buttons}
            </View>
          )}
        </View>
      )}
    </EntryActions>
  );
}
