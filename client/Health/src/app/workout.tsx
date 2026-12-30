import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clearExercises, moveExercise, removeExercise, useAddedExercises } from '@/addedExercises';
import { deleteSet, deleteWorkout, finishWorkout, getWorkout, sumSets, workoutDate, workoutDuration, workoutTime } from '@/api/workouts';
import { Button } from '@/components/Button';
import { Fold } from '@/components/Fold';
import { WorkoutExercise } from '@/components/WorkoutExercise';
import { WorkoutTotals } from '@/components/WorkoutTotals';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';
import { useNow } from '@/useNow';

export default function WorkoutScreen() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: workout, error, setError, load, run, refresh } = useLoad(useCallback(() => getWorkout(id), [id]));
  const now = useNow();
  const added = useAddedExercises().filter((exercise) => exercise.workoutId === id);

  const sets = workout?.sets ?? [];
  const totals = sumSets(sets);
  const names = new Map<string, string>();
  sets.filter((set) => !added.some(({ exerciseId }) => exerciseId === set.exerciseId)).forEach((set) => names.set(set.exerciseId, set.exerciseName));
  added.forEach(({ exerciseId, exerciseName }) => names.set(exerciseId, exerciseName));
  const exercises = [...names].map(([exerciseId, exerciseName]) => ({ workoutId: id, exerciseId, exerciseName }));

  const leave = (action: Promise<unknown>) =>
    action
      .then(() => {
        clearExercises(id);
        router.back();
      })
      .catch((e: Error) => setError(e.message));

  const finish = () => {
    const notDone = sets.filter((set) => set.isPlanned).length;
    if (notDone === 0) {
      leave(finishWorkout(id));
      return;
    }
    Alert.alert('Finish workout?', `Sets that are not done are removed: ${notDone}.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Finish', onPress: () => leave(finishWorkout(id)) },
    ]);
  };

  const confirmDelete = () =>
    Alert.alert('Delete workout?', 'Its sets are deleted too.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => leave(deleteWorkout(id)) },
    ]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets refreshControl={<RefreshControl {...refresh} />}>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {workout && (
        <>
          <View>
            <View style={styles.row}>
              <Text style={styles.title}>{workoutDate(workout)}</Text>
              <Text style={styles.heading}>{workoutDuration(workout, now)}</Text>
            </View>
            <Text style={styles.muted}>{workoutTime(workout)}</Text>
          </View>
          <Fold open={totals.sets > 0} gap={16}>
            <View style={styles.card}>
              <WorkoutTotals totals={totals} />
            </View>
          </Fold>
          {exercises.map(({ exerciseId, exerciseName }, position) => {
            const exerciseSets = sets.filter((set) => set.exerciseId === exerciseId);
            return (
              <WorkoutExercise
                key={exerciseId}
                workoutId={id}
                exerciseId={exerciseId}
                name={exerciseName}
                sets={exerciseSets}
                onChange={load}
                actions={{
                  position,
                  count: exercises.length,
                  onShowProgress: () => router.push({ pathname: '/exercise-progress', params: { id: exerciseId, name: exerciseName } }),
                  onMove: workout.finishedAtUtc ? undefined : (to) => moveExercise(id, exercises, position, to),
                  onRemove: exerciseSets.every((set) => set.isPlanned) ? () => run(Promise.all(exerciseSets.map((set) => deleteSet(id, set.id)))).then(() => removeExercise(id, exerciseId)) : undefined,
                }}
              />
            );
          })}
          <Button label="Add exercise" onPress={() => router.push({ pathname: '/exercises', params: { workoutId: id } })} />
          {!workout.finishedAtUtc && (
            <Button label="Finish workout" variant="outlined" onPress={finish} />
          )}
          <Button variant="text" destructive label="Delete workout" onPress={confirmDelete} />
        </>
      )}
    </ScrollView>
  );
}
