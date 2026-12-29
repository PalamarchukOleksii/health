import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { getWorkouts, startWorkout, workoutDate, workoutDuration, workoutTime } from '@/api/workouts';
import { TabScreen } from '@/components/TabScreen';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';
import { useNow } from '@/useNow';

const open = (id: string) => router.push({ pathname: '/workout', params: { id } });

export default function Workouts() {
  const { styles } = useStyles();
  const { data: workouts, error, setError, refresh } = useLoad(getWorkouts);
  const now = useNow();
  const current = workouts?.find((workout) => !workout.finishedAtUtc);

  const start = () =>
    startWorkout()
      .then(({ id }) => open(id))
      .catch((e: Error) => setError(e.message));

  return (
    <TabScreen title="Workout" {...refresh}>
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
