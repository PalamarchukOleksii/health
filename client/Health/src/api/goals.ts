import { request } from '@/api/client';
import { isoDate } from '@/day';

export type NutrientGoals = { proteinGrams: number | null; carbohydratesGrams: number | null; fatGrams: number | null };
export type Goals = NutrientGoals & { waterMl: number | null; weightKg: number | null };
export type DatedGoals = Goals & { startDate: string };

export const getGoals = () => request<DatedGoals[]>('/goals');
export const setGoals = (goals: Goals) => request(`/goals?date=${isoDate(0)}`, 'PUT', goals);

// Days before the first goals use those too.
export const goalsOn = (history: DatedGoals[] = [], daysAgo = 0) => history.filter(({ startDate }) => startDate <= isoDate(daysAgo)).at(-1) ?? history.at(0);

// Only grams are saved, calories and percentages are calculated from them.
export const NUTRIENTS = [
  { key: 'proteinGrams', label: 'Protein', caloriesPerGram: 4 },
  { key: 'carbohydratesGrams', label: 'Carbs', caloriesPerGram: 4 },
  { key: 'fatGrams', label: 'Fat', caloriesPerGram: 9 },
] as const;

export const goalCalories = (goals: NutrientGoals) =>
  NUTRIENTS.reduce((sum, { key, caloriesPerGram }) => sum + (goals[key] ?? 0) * caloriesPerGram, 0);

// Without one of the nutrients the total would be too low.
export const getCalorieGoal = (goals?: Goals) => (goals && NUTRIENTS.every(({ key }) => goals[key]) ? goalCalories(goals) : null);

export function goalPercents(goals: NutrientGoals): NutrientGoals {
  const percents: NutrientGoals = { proteinGrams: null, carbohydratesGrams: null, fatGrams: null };
  const used = NUTRIENTS.filter(({ key }) => goals[key]);
  let left = 100;
  used.forEach(({ key, caloriesPerGram }, index) => {
    // The last one takes what is left, so rounding still gives 100.
    percents[key] = index === used.length - 1 ? left : Math.round(((goals[key]! * caloriesPerGram) / goalCalories(goals)) * 100);
    left -= percents[key]!;
  });
  return percents;
}

export function goalGrams(calories: number | null, percents: NutrientGoals): NutrientGoals {
  const grams: NutrientGoals = { proteinGrams: null, carbohydratesGrams: null, fatGrams: null };
  NUTRIENTS.forEach(({ key, caloriesPerGram }) => {
    const percent = percents[key];
    if (calories !== null && percent !== null) grams[key] = Math.round((calories * percent) / 100 / caloriesPerGram);
  });
  return grams;
}
