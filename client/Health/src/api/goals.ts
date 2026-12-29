import { request } from '@/api/client';

// null means that goal is not set.
export type NutrientGoals = { proteinGrams: number | null; carbohydratesGrams: number | null; fatGrams: number | null };
export type Goals = NutrientGoals & { waterMl: number | null };

export const getGoals = () => request<Goals | undefined>('/goals');
export const setGoals = (goals: Goals) => request('/goals', 'PUT', goals);
export const deleteGoals = () => request('/goals', 'DELETE');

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
