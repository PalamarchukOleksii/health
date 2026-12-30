import { request } from '@/api/client';
import type { Portion } from '@/api/foods';
import { dayQuery, isoDate, parseDate, recordedAt } from '@/day';

// The position is the number the API uses for the meal.
export const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export type Nutrition = { calories: number; proteinGrams: number; carbohydratesGrams: number; fatGrams: number };
export type FoodIntake = Nutrition & { id: string; foodId: string | null; foodName: string; quantityGrams: number; mealType: number; isFavorite?: boolean; portions?: Portion[] };

export const getFoodIntake = (id: string) => request<FoodIntake>(`/food-intakes/${id}`);
export const getFoodIntakes = (date: string) => request<FoodIntake[]>(`/food-intakes?${dayQuery(date)}`);

// For more than one day it is the average of the days with food.
export async function getFoodTotal(date: string, days: number) {
  const total = await request<Nutrition & { daysLogged: number }>(`/food-intakes/total?${dayQuery(date, days)}`);
  const logged = Math.max(total.daysLogged, 1);
  return {
    calories: total.calories / logged,
    proteinGrams: total.proteinGrams / logged,
    carbohydratesGrams: total.carbohydratesGrams / logged,
    fatGrams: total.fatGrams / logged,
    daysLogged: total.daysLogged,
  };
}

export const getDailyNutrition = async (days: number, key: keyof Nutrition) =>
  (await request<(Nutrition & { date: string })[]>(`/food-intakes/daily?${dayQuery(isoDate(0), days)}`)).map((day) => ({ date: parseDate(day.date), value: day[key] }));

export const sumNutrition = (entries: Nutrition[]) =>
  entries.reduce<Nutrition>(
    (sum, entry) => ({
      calories: sum.calories + entry.calories,
      proteinGrams: sum.proteinGrams + entry.proteinGrams,
      carbohydratesGrams: sum.carbohydratesGrams + entry.carbohydratesGrams,
      fatGrams: sum.fatGrams + entry.fatGrams,
    }),
    { calories: 0, proteinGrams: 0, carbohydratesGrams: 0, fatGrams: 0 },
  );

export const nutritionFor = (entry: FoodIntake, grams: number): Nutrition => {
  const factor = grams / entry.quantityGrams;
  return {
    calories: entry.calories * factor,
    proteinGrams: entry.proteinGrams * factor,
    carbohydratesGrams: entry.carbohydratesGrams * factor,
    fatGrams: entry.fatGrams * factor,
  };
};

export const formatCalories = ({ calories }: { calories: number }) => `${Math.round(calories).toLocaleString()}\u00a0kcal`;
export const formatMacros = ({ proteinGrams, carbohydratesGrams, fatGrams }: Nutrition) =>
  `Protein\u00a0${Math.round(proteinGrams)}\u00a0g · Carbs\u00a0${Math.round(carbohydratesGrams)}\u00a0g · Fat\u00a0${Math.round(fatGrams)}\u00a0g`;

export const trackFood = (foodId: string, quantityGrams: number, mealType: number, daysAgo: number) =>
  request('/food-intakes', 'POST', { foodQuantities: { [foodId]: quantityGrams }, mealType, recordedAtUtc: recordedAt(daysAgo) });
export const updateFoodIntake = (id: string, quantityGrams: number, mealType: number) => request(`/food-intakes/${id}`, 'PUT', { quantityGrams, mealType });

export type QuickFood = Omit<Nutrition, 'calories'> & { name: string; mealType: number };
export const trackQuickFood = (entry: QuickFood, daysAgo: number) => request('/food-intakes/quick', 'POST', { ...entry, recordedAtUtc: recordedAt(daysAgo) });
export const updateQuickFood = (id: string, entry: QuickFood) => request(`/food-intakes/quick/${id}`, 'PUT', entry);

export const copyFood = (date: string, toDate: string, mealType?: number) => request(`/food-intakes/copy?${dayQuery(date)}`, 'POST', { toDate, mealType });

export const deleteFoodIntake = (id: string) => request(`/food-intakes/${id}`, 'DELETE');
