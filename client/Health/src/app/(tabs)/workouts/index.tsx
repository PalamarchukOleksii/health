import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import { setExercises } from '@/addedExercises';
import { deleteRoutine, getRoutines, type Routine } from '@/api/routines';
import { formatMinutes, getWorkouts, getWorkoutTotal, startWorkout, workoutDate, workoutDuration, workoutTime } from '@/api/workouts';
import { Button } from '@/components/Button';
import { EntryRow } from '@/components/EntryRow';
import { Metric } from '@/components/Metric';
import { Pressable } from '@/components/Pressable';
import { TabScreen } from '@/components/TabScreen';
import { WorkoutTotals } from '@/components/WorkoutTotals';
import { isoDate } from '@/day';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';
import { useNow } from '@/useNow';

const open = (id: string) => router.push({ pathname: '/workout', params: { id } });

async function getData() {
  const [workouts, total, routines] = await Promise.all([getWorkouts(), getWorkoutTotal(isoDate(0), 7), getRoutines()]);
  return { workouts, total, routines };
}

export default function Workouts() {
  const { colors, styles } = useStyles();
  const { data, error, setError, run, refresh } = useLoad(getData);
  const workouts = data?.workouts;
  const now = useNow();
  const current = workouts?.find((workout) => !workout.finishedAtUtc);

  const start = (routine?: Routine) =>
    startWorkout(routine?.id)
      .then(({ id }) => {
        setExercises(id, routine?.exercises ?? []);
        open(id);
      })
      .catch((e: Error) => setError(e.message));

  return (
    <TabScreen {...refresh}>
      {data && (
        <View style={styles.hero}>
          <View style={styles.row}>
            <Text style={styles.heroText}>Last 7 days</Text>
            <Text style={styles.heroText}>{formatMinutes(data.total.minutes)}</Text>
          </View>
          <Metric icon={{ ios: 'dumbbell.fill', android: 'fitness_center', web: 'fitness_center' }} total={data.total.workouts} unit={data.total.workouts === 1 ? 'workout' : 'workouts'} size={200} />
          <WorkoutTotals hero totals={data.total} />
        </View>
      )}
      {workouts && (
        <Button label={current ? 'Continue workout' : 'Start workout'} onPress={() => (current ? open(current.id) : start())} />
      )}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {data && (
        <View style={styles.list}>
          <Text style={styles.heading}>Routines</Text>
          <View style={styles.group}>
            {data.routines.map((routine) => (
              <EntryRow
                key={routine.id}
                title={routine.name}
                detail={routine.exercises.map(({ exerciseName, sets }) => (sets.length > 0 ? `${sets.length} × ${exerciseName}` : exerciseName)).join(', ')}
                action={
                  !current && (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Start ${routine.name}`} hitSlop={8} onPress={() => start(routine)}>
                      <SymbolView name={{ ios: 'play.circle.fill', android: 'play_circle', web: 'play_circle' }} size={32} tintColor={colors.primary} />
                    </Pressable>
                  )
                }
                onEdit={() => router.push({ pathname: '/routine', params: { id: routine.id } })}
                onDelete={() => run(deleteRoutine(routine.id))}
              />
            ))}
          </View>
          <Button variant="text" label="Create routine" onPress={() => router.push('/routine')} />
        </View>
      )}
      <View style={styles.list}>
        {!!workouts?.length && <Text style={styles.heading}>History</Text>}
        <View style={styles.group}>
          {workouts?.map((workout) => (
            <Pressable key={workout.id} style={styles.groupRow} accessibilityRole="button" onPress={() => open(workout.id)}>
              <View style={styles.row}>
                <Text style={styles.text}>{workoutDate(workout)}</Text>
                <Text style={styles.text}>{workoutDuration(workout, now)}</Text>
              </View>
              <Text style={styles.muted}>{workoutTime(workout)}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </TabScreen>
  );
}
