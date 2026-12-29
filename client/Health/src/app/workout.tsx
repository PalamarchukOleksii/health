import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clearExercises, removeExercise, setExercises, useAddedExercises } from '@/addedExercises';
import { addSet, deleteSet, deleteWorkout, finishWorkout, getWorkout, updateSet, workoutDate, workoutDuration, workoutTime, type SetInput } from '@/api/workouts';
import { EntryRow } from '@/components/EntryRow';
import { SetDialog } from '@/components/SetDialog';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';
import { useNow } from '@/useNow';

type Editing = { exerciseId: string; exerciseName: string; setId?: string; initial?: SetInput };

export default function WorkoutScreen() {
  const { colors, styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: workout, error, setError, run, refresh } = useLoad(useCallback(() => getWorkout(id), [id]));
  const now = useNow();
  const added = useAddedExercises().filter((exercise) => exercise.workoutId === id);
  const [editing, setEditing] = useState<Editing>();

  const sets = workout?.sets ?? [];
  const totals = [
    { label: 'Sets', value: sets.length },
    { label: 'Reps', value: sets.reduce((sum, { reps }) => sum + reps, 0) },
    { label: 'Total kg', value: sets.reduce((sum, { reps, weightKg }) => sum + reps * weightKg, 0) },
  ];
  const names = new Map<string, string>();
  sets.filter((set) => !added.some(({ exerciseId }) => exerciseId === set.exerciseId)).forEach((set) => names.set(set.exerciseId, set.exerciseName));
  added.forEach(({ exerciseId, exerciseName }) => names.set(exerciseId, exerciseName));
  const exercises = [...names].map(([exerciseId, exerciseName]) => ({ workoutId: id, exerciseId, exerciseName }));

  const move = (from: number, to: number) => {
    const moved = [...exercises];
    moved.splice(to, 0, ...moved.splice(from, 1));
    setExercises(id, moved);
  };

  const show = (value?: Editing) => {
    setEditing(value);
    setError('');
  };

  const save = (values: SetInput) => {
    if (!editing) return;
    run(editing.setId ? updateSet(id, editing.setId, values) : addSet(id, editing.exerciseId, values), () => show());
  };

  const leave = (action: Promise<unknown>) =>
    action
      .then(() => {
        clearExercises(id);
        router.back();
      })
      .catch((e: Error) => setError(e.message));

  const confirmDelete = () =>
    Alert.alert('Delete workout?', 'Its sets are deleted too.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => leave(deleteWorkout(id)) },
    ]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]} refreshControl={<RefreshControl {...refresh} />}>
      {!!error && !editing && <Text style={styles.error}>{error}</Text>}
      {workout && (
        <>
          <View>
            <View style={styles.row}>
              <Text style={styles.title}>{workoutDate(workout)}</Text>
              <Text style={styles.heading}>{workoutDuration(workout, now)}</Text>
            </View>
            <Text style={styles.muted}>{workoutTime(workout)}</Text>
          </View>
          {sets.length > 0 && (
            <View style={[styles.card, styles.row]}>
              {totals.map(({ label, value }) => (
                <View key={label} style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={styles.heading}>{value.toLocaleString()}</Text>
                  <Text style={styles.muted}>{label}</Text>
                </View>
              ))}
            </View>
          )}
          {exercises.map(({ exerciseId, exerciseName }, position) => {
            const exerciseSets = sets.filter((set) => set.exerciseId === exerciseId);
            return (
              <View key={exerciseId} style={styles.list}>
                <View style={styles.row}>
                  <Text style={[styles.heading, { flex: 1 }]}>{exerciseName}</Text>
                  {exerciseSets.length === 0 && (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${exerciseName}`} hitSlop={8} onPress={() => removeExercise(id, exerciseId)}>
                      <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} tintColor={colors.placeholder} />
                    </Pressable>
                  )}
                  {!workout.finishedAtUtc && position > 0 && (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Move ${exerciseName} up`} hitSlop={8} onPress={() => move(position, position - 1)}>
                      <SymbolView name={{ ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' }} tintColor={colors.placeholder} />
                    </Pressable>
                  )}
                  {!workout.finishedAtUtc && position < exercises.length - 1 && (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Move ${exerciseName} down`} hitSlop={8} onPress={() => move(position, position + 1)}>
                      <SymbolView name={{ ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' }} tintColor={colors.placeholder} />
                    </Pressable>
                  )}
                  {/* A new set starts with the values of the previous one. */}
                  <Pressable accessibilityRole="button" accessibilityLabel={`Add set of ${exerciseName}`} hitSlop={8} onPress={() => show({ exerciseId, exerciseName, initial: exerciseSets.at(-1) })}>
                    <SymbolView name={{ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }} size={28} tintColor={colors.primary} />
                  </Pressable>
                </View>
                {exerciseSets.map((set, index) => (
                  <EntryRow
                    key={set.id}
                    title={`${set.weightKg} kg × ${set.reps}`}
                    detail={`Set ${index + 1}`}
                    onEdit={() => show({ exerciseId, exerciseName, setId: set.id, initial: set })}
                    onDelete={() => run(deleteSet(id, set.id))}
                  />
                ))}
              </View>
            );
          })}
          <Pressable style={styles.button} accessibilityRole="button" onPress={() => router.push({ pathname: '/exercises', params: { workoutId: id } })}>
            <Text style={styles.buttonText}>Add exercise</Text>
          </Pressable>
          {!workout.finishedAtUtc && (
            <Pressable style={[styles.chip, { flex: 0 }]} accessibilityRole="button" onPress={() => leave(finishWorkout(id))}>
              <Text style={styles.chipText}>Finish workout</Text>
            </Pressable>
          )}
          <Pressable accessibilityRole="button" onPress={confirmDelete}>
            <Text style={[styles.link, { color: colors.error }]}>Delete workout</Text>
          </Pressable>
        </>
      )}
      {editing && <SetDialog title={editing.exerciseName} initial={editing.initial} error={error} onSave={save} onClose={() => show()} />}
    </ScrollView>
  );
}
