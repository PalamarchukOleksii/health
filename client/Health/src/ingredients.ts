import type { Ingredient } from '@/api/recipes';
import { createStore } from '@/store';

// Shared by the recipe form and the food list where its ingredients are picked.
const store = createStore<Ingredient[]>('ingredients', []);

export const useIngredients = store.useValue;
export const setIngredients = store.set;

export const removeIngredient = (foodId: string) => store.set(store.get().filter((ingredient) => ingredient.foodId !== foodId));

export function setIngredient(foodId: string, quantityGrams: number) {
  const others = store.get().filter((ingredient) => ingredient.foodId !== foodId);
  store.set([...others, { foodId, quantityGrams }]);
}
