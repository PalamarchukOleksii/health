import { request } from '@/api/client';

export type Portion = { name: string; grams: number };

type FoodResponse = {
  id: string;
  userId: string | null;
  name: string;
  barcode: string | null;
  proteinGramsPerGram: number;
  carbohydratesGramsPerGram: number;
  fatGramsPerGram: number;
  caloriesPerGram: number;
  isRecipe?: boolean;
  portions?: Portion[];
  isFavorite?: boolean;
  lastLoggedAtUtc?: string | null;
};

export type FoodInput = { name: string; barcode: string | null; protein: number; carbohydrates: number; fat: number };
export type Food = FoodInput & { id: string; calories: number; isMine: boolean; isRecipe: boolean; portions: Portion[]; isFavorite: boolean; lastLoggedAtUtc: string };

type LabelResponse = { proteinGramsPer100Grams: number | null; carbohydratesGramsPer100Grams: number | null; fatGramsPer100Grams: number | null };
export type Label = { protein: string; carbohydrates: string; fat: string };

const toText = (grams: number | null) => (grams === null ? '' : String(grams));

export const toBarcode = (text: string) => (text.length === 12 ? `0${text}` : text);

const per100 = (perGram: number) => Number((perGram * 100).toFixed(2));
const perGram = (per100: number) => Number((per100 / 100).toFixed(6));

const toFood = (food: FoodResponse): Food => ({
  id: food.id,
  name: food.name,
  barcode: food.barcode,
  protein: per100(food.proteinGramsPerGram),
  carbohydrates: per100(food.carbohydratesGramsPerGram),
  fat: per100(food.fatGramsPerGram),
  calories: food.caloriesPerGram * 100,
  isMine: food.userId !== null,
  isRecipe: food.isRecipe ?? false,
  portions: food.portions ?? [],
  isFavorite: food.isFavorite ?? false,
  lastLoggedAtUtc: food.lastLoggedAtUtc ?? '',
});

const toRequest = (food: FoodInput) => ({
  name: food.name,
  barcode: food.barcode,
  proteinGramsPerGram: perGram(food.protein),
  carbohydratesGramsPerGram: perGram(food.carbohydrates),
  fatGramsPerGram: perGram(food.fat),
});

export const foodNutrition = (food: Food, grams: number) => ({
  calories: (food.calories * grams) / 100,
  proteinGrams: (food.protein * grams) / 100,
  carbohydratesGrams: (food.carbohydrates * grams) / 100,
  fatGrams: (food.fat * grams) / 100,
});

export async function getFoods() {
  const foods = await request<FoodResponse[]>('/foods');
  return foods.map(toFood).sort((a, b) => a.name.localeCompare(b.name));
}

export const getFood = async (id: string) => toFood(await request<FoodResponse>(`/foods/${id}`));
export const createFood = (food: FoodInput) => request('/foods', 'POST', toRequest(food));
export async function scanLabel(image: string) {
  const label = await request<LabelResponse>('/foods/label', 'POST', { image });
  return { protein: toText(label.proteinGramsPer100Grams), carbohydrates: toText(label.carbohydratesGramsPer100Grams), fat: toText(label.fatGramsPer100Grams) };
}
export const updateFood = (id: string, food: FoodInput) => request(`/foods/${id}`, 'PUT', toRequest(food));
export const setPortions = (id: string, portions: Portion[]) => request(`/foods/${id}/portions`, 'PUT', { portions });
export const setFavorite = (id: string, favorite: boolean) => request(`/foods/${id}/favorite`, favorite ? 'PUT' : 'DELETE');
export const deleteFood = (id: string) => request(`/foods/${id}`, 'DELETE');
