import { request } from '@/api/client';
import { dayQuery } from '@/day';

// The position is the number the API uses for the meal.
export const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export type Nutrition = { calories: number; proteinGrams: number; carbohydratesGrams: number; fatGrams: number };
export type FoodIntake = Nutrition & { id: string; foodName: string; quantityGrams: number; mealType: number };

export const getFoodIntakes = (date: string) => request<FoodIntake[]>(`/food-intakes?${dayQuery(date)}`);
export const getFoodTotal = (date: string) => request<Nutrition>(`/food-intakes/total?${dayQuery(date)}`);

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

export const trackFood = (foodId: string, quantityGrams: number, mealType: number) =>
  request('/food-intakes', 'POST', { foodQuantities: { [foodId]: quantityGrams }, mealType });
export const updateFoodIntake = (id: string, quantityGrams: number, mealType: number) => request(`/food-intakes/${id}`, 'PUT', { quantityGrams, mealType });
export const deleteFoodIntake = (id: string) => request(`/food-intakes/${id}`, 'DELETE');
