import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { formatMinutes, getWorkouts, getWorkoutTotal, startWorkout, workoutDate, workoutDuration, workoutTime } from '@/api/workouts';
import { Metric } from '@/components/Metric';
import { TabScreen } from '@/components/TabScreen';
import { WorkoutTotals } from '@/components/WorkoutTotals';
import { isoDate } from '@/day';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';
import { useNow } from '@/useNow';

const open = (id: string) => router.push({ pathname: '/workout', params: { id } });

async function getData() {
  const [workouts, total] = await Promise.all([getWorkouts(), getWorkoutTotal(isoDate(0), 7)]);
  return { workouts, total };
}

export default function Workouts() {
  const { styles } = useStyles();
  const { data, error, setError, refresh } = useLoad(getData);
  const workouts = data?.workouts;
  const now = useNow();
  const current = workouts?.find((workout) => !workout.finishedAtUtc);

  const start = () =>
    startWorkout()
      .then(({ id }) => open(id))
      .catch((e: Error) => setError(e.message));

  return (
    <TabScreen title="Workout" {...refresh}>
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
        <Pressable style={styles.button} accessibilityRole="button" onPress={() => (current ? open(current.id) : start())}>
          <Text style={styles.buttonText}>{current ? 'Continue workout' : 'Start workout'}</Text>
        </Pressable>
      )}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.list}>
        {workouts?.map((workout) => (
          <Pressable key={workout.id} style={styles.card} accessibilityRole="button" onPress={() => open(workout.id)}>
            <View style={styles.row}>
              <Text style={styles.text}>{workoutDate(workout)}</Text>
              <Text style={styles.text}>{workoutDuration(workout, now)}</Text>
            </View>
            <Text style={styles.muted}>{workoutTime(workout)}</Text>
          </Pressable>
        ))}
      </View>
    </TabScreen>
  );
}
