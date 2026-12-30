import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { addSet, deleteSet, getPreviousSets, updateSet, type SetInput, type WorkoutSet } from '@/api/workouts';
import { Button } from '@/components/Button';
import { ExerciseCard, type ExerciseActions } from '@/components/ExerciseCard';
import { SetRow } from '@/components/SetRow';
import { useStyles } from '@/styles';

type Props = { workoutId: string; exerciseId: string; name: string; sets: WorkoutSet[]; actions: ExerciseActions; onChange: () => Promise<unknown> };

export function WorkoutExercise({ workoutId, exerciseId, name, sets, actions, onChange }: Props) {
  const { styles } = useStyles();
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

  const add = () => {
    const { weightKg, reps } = sets.at(-1) ?? previous[0] ?? { weightKg: 0, reps: 10 };
    const type = previous[sets.length]?.type ?? 0;
    run(addSet(workoutId, exerciseId, { weightKg, reps, type, toFailure: false, isPlanned: sets.at(-1)?.isPlanned }));
  };

  return (
    <ExerciseCard name={name} hasSets={sets.length > 0} {...actions}>
      {sets.map((set, index) => (
        <SetRow
          key={set.id}
          position={index + 1}
          saved={set}
          previous={previous[index]}
          canBeDone
          onSave={(values) => run(updateSet(workoutId, set.id, values))}
          onDelete={() => run(deleteSet(workoutId, set.id))}
        />
      ))}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button label="+ Add set" variant="outlined" onPress={add} />
    </ExerciseCard>
  );
}
