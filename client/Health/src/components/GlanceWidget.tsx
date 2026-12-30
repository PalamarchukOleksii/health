import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { getChart } from '@/api/charts';
import { getFoodTotal } from '@/api/diary';
import { getCalorieGoal, NUTRIENTS, type Goals } from '@/api/goals';
import { getWaterTotal } from '@/api/water';
import { formatChange, getWeights, weightDate, weightGoalText, weightSummary } from '@/api/weight';
import { formatMinutes, getWorkout, getWorkouts, getWorkoutTotal, sumSets, workoutDate, workoutDuration, workoutTime } from '@/api/workouts';
import { Chart } from '@/components/Chart';
import { Metric } from '@/components/Metric';
import { MuscleChart } from '@/components/MuscleChart';
import { Nutrients } from '@/components/Nutrients';
import { Pressable } from '@/components/Pressable';
import { WorkoutTotals } from '@/components/WorkoutTotals';
import { isoDate } from '@/day';
import { isChart, type Widget } from '@/glance';
import { useStyles } from '@/styles';
import { useNow } from '@/useNow';

const getLatestWorkout = async () => {
  const latest = (await getWorkouts()).at(0);
  return latest && getWorkout(latest.id);
};

// Today is not over yet and would make an average too low, so it only counts when no other day is logged.
async function getAverage<T extends { daysLogged: number }>(getTotal: (date: string, days: number) => Promise<T>, days: number) {
  const average = days > 1 ? await getTotal(isoDate(1), days) : undefined;
  return average?.daysLogged ? average : getTotal(isoDate(0), days);
}

export async function getWidgetData({ id, type, days, shown }: Widget) {
  return {
    id,
    type,
    days,
    food: type === 'food' ? await getAverage(getFoodTotal, days) : undefined,
    water: type === 'water' ? await getAverage(getWaterTotal, days) : undefined,
    latest: type === 'workout' && days === 1 ? await getLatestWorkout() : undefined,
    workouts: type === 'workout' && days > 1 ? await getWorkoutTotal(isoDate(0), days) : undefined,
    chart: isChart(type) ? await getChart(type, days, shown) : undefined,
    weight: type === 'weight' ? weightSummary(await getWeights(), days) : undefined,
  };
}

function goalText(total: number, goal: number, unit: string, days: number) {
  const left = Math.round(goal - total);
  if (days > 1 && left < 0) return `${(-left).toLocaleString()} ${unit} above goal`;
  if (left <= 0) return 'Goal reached';
  return `${left.toLocaleString()} ${unit} ${days > 1 ? 'below goal' : 'left'}`;
}

type Props = { shown: string[]; data: Awaited<ReturnType<typeof getWidgetData>>; goals?: Goals };

export function GlanceWidget({ shown, data, goals }: Props) {
  const { styles } = useStyles();
  const now = useNow();
  const { type, days, food, water, latest, workouts, weight, chart } = data;
  const daysLogged = (food ?? water)?.daysLogged;
  const nothingLogged = days > 1 && daysLogged === 0;
  const shows = (...keys: string[]) => !nothingLogged && keys.some((key) => shown.includes(key));

  const heroText = (text: string) => <Text style={[styles.heroText, { textAlign: 'center' }]}>{text}</Text>;
  const average = days > 1 && heroText(nothingLogged ? `Nothing logged in the last ${days} days` : `Daily average, ${daysLogged} of ${days} days logged`);

  if (chart) return 'muscles' in chart ? <MuscleChart {...chart} /> : <Chart {...chart} />;

  const goal = food ? getCalorieGoal(goals) : water ? goals?.waterMl : goals?.weightKg;
  if (!goal && shown.every((key) => key === 'left')) return null;

  if (food) {
    return (
      <Pressable style={styles.hero} accessibilityRole="button" onPress={() => router.navigate('/diary')}>
        {average}
        {shows('calories') && <Metric icon={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }} total={food.calories} goal={goal} unit="kcal" size={160} />}
        {!!goal && shows('left') && heroText(goalText(food.calories, goal, 'kcal', days))}
        {NUTRIENTS.some(({ key }) => shows(key)) && <Nutrients total={food} goals={goals} shown={shown} />}
      </Pressable>
    );
  }

  if (water) {
    return (
      <Pressable style={styles.hero} accessibilityRole="button" onPress={() => router.navigate('/hydration')}>
        {average}
        {shows('amount') && <Metric icon={{ ios: 'drop.fill', android: 'water_drop', web: 'water_drop' }} total={water.amountMl} goal={goal} unit="ml" size={160} />}
        {!!goal && shows('left') && heroText(goalText(water.amountMl, goal, 'ml', days))}
      </Pressable>
    );
  }

  if (type === 'weight') {
    return (
      <Pressable style={styles.hero} accessibilityRole="button" onPress={() => router.navigate('/weight')}>
        {!weight && heroText(days > 1 ? `No weight in the last ${days} days` : 'No weight yet')}
        {weight && (
          <>
            {days > 1 && heroText(`Last ${days} days`)}
            {shows('weight') && <Metric icon={{ ios: 'scalemass.fill', android: 'monitor_weight', web: 'monitor_weight' }} total={weight.weightKg} digits={1} unit="kg" size={160} />}
            {shows('change') && weight.changeKg !== undefined && heroText(formatChange(weight.changeKg))}
            {!!goal && shows('left') && heroText(weightGoalText(weight.weightKg, goal))}
            {days === 1 && shows('date') && heroText(weightDate(weight.latest))}
          </>
        )}
      </Pressable>
    );
  }

  if (workouts) {
    return (
      <Pressable style={[styles.hero, styles.list]} accessibilityRole="button" onPress={() => router.navigate('/workouts')}>
        <Text style={styles.heroText}>Workouts, last {days} days</Text>
        <View style={styles.row}>
          {shows('workouts') && (
            <Text style={[styles.heading, styles.heroHeading]}>
              {workouts.workouts} {workouts.workouts === 1 ? 'workout' : 'workouts'}
            </Text>
          )}
          {shows('duration') && <Text style={[styles.heading, styles.heroHeading]}>{formatMinutes(workouts.minutes)}</Text>}
        </View>
        {shows('sets', 'reps', 'weightKg') && <WorkoutTotals hero totals={workouts} shown={shown} />}
      </Pressable>
    );
  }

  return (
    latest && (
      <Pressable style={[styles.hero, styles.list]} accessibilityRole="button" onPress={() => router.push({ pathname: '/workout', params: { id: latest.id } })}>
        <Text style={styles.heroText}>Latest workout</Text>
        <View style={styles.row}>
          {shows('date') && <Text style={[styles.heading, styles.heroHeading]}>{workoutDate(latest)}</Text>}
          {shows('duration') && <Text style={[styles.heading, styles.heroHeading]}>{workoutDuration(latest, now)}</Text>}
        </View>
        {shows('time') && <Text style={styles.heroText}>{workoutTime(latest)}</Text>}
        {shows('sets', 'reps', 'weightKg') && <WorkoutTotals hero totals={sumSets(latest.sets)} shown={shown} />}
      </Pressable>
    )
  );
}
