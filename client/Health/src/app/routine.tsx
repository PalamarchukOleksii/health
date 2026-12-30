import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clearExercises, moveExercise, removeExercise, ROUTINE_FORM, setExercises, useAddedExercises } from '@/addedExercises';
import { createRoutine, getRoutines, updateRoutine } from '@/api/routines';
import type { SetInput } from '@/api/workouts';
import { Button } from '@/components/Button';
import { ExerciseCard } from '@/components/ExerciseCard';
import { Input } from '@/components/Input';
import { SetRow } from '@/components/SetRow';
import { useStyles } from '@/styles';

export default function RoutineForm() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [name, setName] = useState('');
  const [sets, setSets] = useState<(SetInput & { exerciseId: string; key: number })[]>([]);
  const nextKey = useRef(0);
  const [error, setError] = useState('');
  const exercises = useAddedExercises().filter((exercise) => exercise.workoutId === ROUTINE_FORM);

  useEffect(() => {
    clearExercises(ROUTINE_FORM);
    if (!id) return;
    getRoutines()
      .then((routines) => {
        const routine = routines.find((routine) => routine.id === id);
        if (!routine) return;
        setName(routine.name);
        setExercises(ROUTINE_FORM, routine.exercises);
        setSets(routine.exercises.flatMap(({ exerciseId, sets }) => sets.map((set) => ({ ...set, exerciseId, key: nextKey.current++ }))));
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const addSet = (exerciseId: string, last: SetInput = { weightKg: 0, reps: 10, type: 0, toFailure: false }) =>
    setSets([...sets, { exerciseId, weightKg: last.weightKg, reps: last.reps, type: 0, toFailure: false, key: nextKey.current++ }]);

  const save = () => {
    const routine = { name, exercises: exercises.map(({ exerciseId }) => ({ exerciseId, sets: sets.filter((set) => set.exerciseId === exerciseId) })) };
    (id ? updateRoutine(id, routine) : createRoutine(routine)).then(() => router.back()).catch((e: Error) => setError(e.message));
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Input label="Name" value={name} onChangeText={setName} />
      {exercises.map(({ exerciseId, exerciseName }, position) => {
        const exerciseSets = sets.filter((set) => set.exerciseId === exerciseId);
        return (
          <ExerciseCard
            key={exerciseId}
            name={exerciseName}
            position={position}
            count={exercises.length}
            onMove={(to) => moveExercise(ROUTINE_FORM, exercises, position, to)}
            onRemove={() => {
              removeExercise(ROUTINE_FORM, exerciseId);
              setSets((all) => all.filter((set) => set.exerciseId !== exerciseId));
            }}
            hasSets={exerciseSets.length > 0}>
            {exerciseSets.map((set, index) => (
              <SetRow
                key={set.key}
                position={index + 1}
                saved={set}
                saveDelay={0}
                onSave={(values) => setSets((all) => all.map((other) => (other.key === set.key ? { ...other, ...values } : other)))}
                onDelete={() => setSets((all) => all.filter((other) => other.key !== set.key))}
              />
            ))}
            <Button label="+ Add set" variant="outlined" onPress={() => addSet(exerciseId, exerciseSets.at(-1))} />
          </ExerciseCard>
        );
      })}
      <Button label="Add exercise" variant="outlined" onPress={() => router.push({ pathname: '/exercises', params: { workoutId: ROUTINE_FORM } })} />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button label="Save" onPress={save} />
    </ScrollView>
  );
}
