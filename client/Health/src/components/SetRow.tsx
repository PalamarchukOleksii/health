import { MenuView } from '@expo/ui/community/menu';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { SET_TYPES, type SetInput } from '@/api/workouts';
import { EntryActions } from '@/components/EntryActions';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

type Props = { position: number; saved: SetInput; previous?: SetInput; onSave: (set: SetInput) => void; onDelete: () => unknown };

export function SetRow({ position, saved, previous, onSave, onDelete }: Props) {
  const { colors, styles } = useStyles();
  const [weight, setWeight] = useState(String(saved.weightKg));
  const [reps, setReps] = useState(String(saved.reps));
  const [type, setType] = useState(saved.type);
  const [toFailure, setToFailure] = useState(saved.toFailure);
  const pending = useRef<() => void>(undefined);

  const weightKg = toNumber(weight);
  const changed = reps !== '' && (weightKg !== saved.weightKg || Number(reps) !== saved.reps || type !== saved.type || toFailure !== saved.toFailure);

  // Saves shortly after the last change, or at once when the screen closes.
  useEffect(() => {
    pending.current = undefined;
    if (!changed) return;
    const save = () => {
      pending.current = undefined;
      onSave({ weightKg, reps: Number(reps), type, toFailure });
    };
    pending.current = save;
    const timer = setTimeout(() => pending.current?.(), 800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weight, reps, type, toFailure]);

  useEffect(() => () => pending.current?.(), []);

  const remove = () => {
    pending.current = undefined;
    return onDelete();
  };

  return (
    <EntryActions name={`set ${position}`} onDelete={remove}>
      {(buttons) => (
        <View style={styles.set}>
          <View style={styles.setRow}>
            <View style={[styles.setType, { flexDirection: 'row', alignItems: 'center' }]}>
              <Text style={[styles.muted, { width: 20 }]}>{position}</Text>
              <MenuView
                actions={SET_TYPES.map((title, index) => ({ id: String(index), title, state: index === type ? 'on' : 'off' }))}
                onPressAction={({ nativeEvent }) => setType(Number(nativeEvent.event))}>
                <View accessibilityLabel={`Set ${position} type: ${SET_TYPES[type]}`} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                  <Text style={styles.chipText}>{SET_TYPES[type][0]}</Text>
                  <SymbolView name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }} size={20} tintColor={colors.primary} />
                </View>
              </MenuView>
            </View>
            <TextInput style={[styles.input, styles.setInput]} accessibilityLabel={`Set ${position} weight in kilograms`} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" selectTextOnFocus />
            <TextInput style={[styles.input, styles.setInput]} accessibilityLabel={`Set ${position} reps`} value={reps} onChangeText={setReps} keyboardType="number-pad" selectTextOnFocus />
            <Pressable
              style={styles.setFailure}
              accessibilityRole="checkbox"
              accessibilityLabel={`Set ${position} to failure`}
              accessibilityState={{ checked: toFailure }}
              hitSlop={8}
              onPress={() => setToFailure(!toFailure)}>
              <SymbolView
                name={toFailure ? { ios: 'checkmark.square.fill', android: 'check_box', web: 'check_box' } : { ios: 'square', android: 'check_box_outline_blank', web: 'check_box_outline_blank' }}
                tintColor={toFailure ? colors.primary : colors.placeholder}
              />
            </Pressable>
            {buttons}
          </View>
          {previous && (
            <Text style={styles.muted}>
              Last: {previous.weightKg} kg × {previous.reps}
            </Text>
          )}
        </View>
      )}
    </EntryActions>
  );
}
