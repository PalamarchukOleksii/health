import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { addSet, deleteSet, getPreviousSets, updateSet, type SetInput, type WorkoutSet } from '@/api/workouts';
import { SetRow } from '@/components/SetRow';
import { useEntryActions } from '@/entryActions';
import { useStyles } from '@/styles';

type Props = { workoutId: string; exerciseId: string; name: string; sets: WorkoutSet[]; actions: ReactNode; onChange: () => Promise<unknown> };

export function WorkoutExercise({ workoutId, exerciseId, name, sets, actions, onChange }: Props) {
  const { colors, styles } = useStyles();
  const { swipe } = useEntryActions();
  const [previous, setPrevious] = useState<SetInput[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getPreviousSets(workoutId, exerciseId)
      .then(setPrevious)
      .catch((e: Error) => setError(e.message));
  }, [workoutId, exerciseId]);

  const run = (action: Promise<unknown>) =>
    action
      .then(() => {
        setError('');
        return onChange();
      })
      .catch((e: Error) => setError(e.message));

  // A new set copies the last one, but has the type that set had in the previous workout.
  const add = () => {
    const { weightKg, reps } = sets.at(-1) ?? previous[0] ?? { weightKg: 0, reps: 10 };
    const type = previous[sets.length]?.type ?? 0;
    run(addSet(workoutId, exerciseId, { weightKg, reps, type, toFailure: false }));
  };

  return (
    <View style={[styles.card, styles.list]}>
      <View style={styles.row}>
        <Text style={[styles.heading, { flex: 1 }]}>{name}</Text>
        {actions}
      </View>
      {sets.length > 0 && (
        <View style={[styles.setRow, { paddingHorizontal: 8 }]}>
          <Text style={[styles.muted, styles.setType]}>Set</Text>
          <Text style={[styles.muted, styles.setLabel]}>kg</Text>
          <Text style={[styles.muted, styles.setLabel]}>Reps</Text>
          <Text style={[styles.muted, styles.setFailure]}>Failure</Text>
          {!swipe && <View style={{ width: 24 }} />}
        </View>
      )}
      {sets.map((set, index) => (
        <SetRow
          key={set.id}
          position={index + 1}
          saved={set}
          previous={previous[index]}
          onSave={(values) => run(updateSet(workoutId, set.id, values))}
          onDelete={() => run(deleteSet(workoutId, set.id))}
        />
      ))}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={[styles.chip, { flex: 0, backgroundColor: colors.background }]} accessibilityRole="button" onPress={add}>
        <Text style={styles.chipText}>+ Add set</Text>
      </Pressable>
    </View>
  );
}
