import type { Point } from '@/chart';
import { getDailyNutrition, type Nutrition } from '@/api/diary';
import { getExerciseProgress, getRecords, type BestSet } from '@/api/exercises';
import { getCalorieGoal, getGoals } from '@/api/goals';
import { getDailyWater } from '@/api/water';
import { getWeights, weightPoints } from '@/api/weight';
import { getMuscleSets, type MuscleSets } from '@/api/workouts';
import { daysSince, isoDate } from '@/day';
import type { ChartType, FoodChartType } from '@/glance';

export type MuscleChartData = { title: string; muscles: MuscleSets[] };
export type ChartData = { title: string; points: Point[]; days?: number; unit: string; digits?: number; goal?: number | null };

export const FOOD_CHARTS: Record<FoodChartType, { title: string; unit: string; key: keyof Nutrition }> = {
  caloriesChart: { title: 'Calories', unit: 'kcal', key: 'calories' },
  proteinChart: { title: 'Protein', unit: 'g', key: 'proteinGrams' },
  carbsChart: { title: 'Carbs', unit: 'g', key: 'carbohydratesGrams' },
  fatChart: { title: 'Fat', unit: 'g', key: 'fatGrams' },
};

export const isFoodChart = (type: ChartType): type is FoodChartType => type in FOOD_CHARTS;

export function exerciseChart(title: string, workouts: BestSet[], days: number): ChartData {
  const hasWeight = workouts.length > 0 && getRecords(workouts).bestSet.weightKg > 0;
  const points = workouts.map(({ startedAtUtc, weightKg, reps }) => ({ date: new Date(startedAtUtc), value: hasWeight ? weightKg : reps }));
  return { title, unit: hasWeight ? 'kg' : 'reps', digits: 1, points: points.filter(({ date }) => daysSince(date) < days) };
}

export async function getChart(type: ChartType, days: number, [exerciseId, exerciseName]: string[] = []): Promise<ChartData | MuscleChartData> {
  if (isFoodChart(type)) {
    const { title, unit, key } = FOOD_CHARTS[type];
    const [goals, points] = await Promise.all([getGoals(), getDailyNutrition(days, key)]);
    return { title, unit, points, days, goal: key === 'calories' ? getCalorieGoal(goals) : goals?.[key] };
  }

  switch (type) {
    case 'waterChart': {
      const [goals, points] = await Promise.all([getGoals(), getDailyWater(days)]);
      return { title: 'Water', unit: 'ml', points, days, goal: goals?.waterMl };
    }
    case 'weightChart':
      return { title: 'Body weight', unit: 'kg', digits: 1, points: weightPoints(await getWeights(), days) };
    case 'muscleChart':
      return { title: 'Muscle distribution', muscles: await getMuscleSets(isoDate(0), days) };
    case 'exerciseChart':
      return exerciseChart(exerciseName, (await getExerciseProgress(exerciseId)).at(0)?.workouts ?? [], days);
  }
}
