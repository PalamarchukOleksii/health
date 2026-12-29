import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { getFoodTotal } from '@/api/diary';
import { getCalorieGoal, getGoals } from '@/api/goals';
import { getWaterTotal } from '@/api/water';
import { getWorkouts, workoutDate, workoutDuration, workoutTime } from '@/api/workouts';
import { Metric } from '@/components/Metric';
import { Nutrients } from '@/components/Nutrients';
import { TabScreen } from '@/components/TabScreen';
import { isoDate } from '@/day';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';
import { useNow } from '@/useNow';

async function getToday() {
  const today = isoDate(0);
  const [food, water, workouts, goals] = await Promise.all([getFoodTotal(today), getWaterTotal(today), getWorkouts(), getGoals()]);
  return { food, water, workout: workouts.at(0), goals };
}

export default function AtAGlance() {
  const { styles } = useStyles();
  const { data, error, refresh } = useLoad(getToday);
  const now = useNow();

  return (
    <TabScreen title="At a Glance" {...refresh}>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {data && (
        <>
          <Pressable style={styles.hero} accessibilityRole="button" onPress={() => router.navigate('/diary')}>
            <Metric icon={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }} total={data.food.calories} goal={getCalorieGoal(data.goals)} unit="kcal" size={160} />
            <Nutrients total={data.food} goals={data.goals} />
          </Pressable>
          <Pressable style={styles.hero} accessibilityRole="button" onPress={() => router.navigate('/hydration')}>
            <Metric icon={{ ios: 'drop.fill', android: 'water_drop', web: 'water_drop' }} total={data.water} goal={data.goals?.waterMl} unit="ml" size={160} />
          </Pressable>
          {data.workout && (
            <Pressable style={styles.card} accessibilityRole="button" onPress={() => router.push({ pathname: '/workout', params: { id: data.workout!.id } })}>
              <Text style={styles.muted}>Latest workout</Text>
              <View style={styles.row}>
                <Text style={styles.heading}>{workoutDate(data.workout)}</Text>
                <Text style={styles.heading}>{workoutDuration(data.workout, now)}</Text>
              </View>
              <Text style={styles.muted}>{workoutTime(data.workout)}</Text>
            </Pressable>
          )}
        </>
      )}
    </TabScreen>
  );
}
