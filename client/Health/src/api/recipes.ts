import { request } from '@/api/client';
import { getFoodIntakes } from '@/api/diary';
import { getFoods } from '@/api/foods';

export type Ingredient = { foodId: string; quantityGrams: number };
type Recipe = { id: string; name: string; ingredients: Ingredient[] };

const toRequest = (name: string, ingredients: Ingredient[]) => ({
  name,
  foodQuantities: Object.fromEntries(ingredients.map(({ foodId, quantityGrams }) => [foodId, quantityGrams])),
});

export const getRecipe = (id: string) => request<Recipe>(`/recipes/${id}`);
export const createRecipe = (name: string, ingredients: Ingredient[]) => request('/recipes', 'POST', toRequest(name, ingredients));
export const updateRecipe = (id: string, name: string, ingredients: Ingredient[]) => request(`/recipes/${id}`, 'PUT', toRequest(name, ingredients));

// A recipe can't be an ingredient, so its own ingredients are used, in the amount that was eaten.
export async function getMealIngredients(date: string, meal: number) {
  const [entries, foods] = await Promise.all([getFoodIntakes(date), getFoods()]);
  const amounts = new Map<string, number>();

  for (const { foodId, quantityGrams, mealType } of entries) {
    if (mealType !== meal || !foodId) continue;
    const isRecipe = foods.some((food) => food.id === foodId && food.isRecipe);
    const parts = isRecipe ? (await getRecipe(foodId)).ingredients : [{ foodId, quantityGrams }];
    const total = parts.reduce((sum, part) => sum + part.quantityGrams, 0);
    for (const part of parts) amounts.set(part.foodId, (amounts.get(part.foodId) ?? 0) + (part.quantityGrams * quantityGrams) / total);
  }

  return [...amounts].map(([foodId, grams]) => ({ foodId, quantityGrams: Math.max(1, Math.round(grams)) }));
}
