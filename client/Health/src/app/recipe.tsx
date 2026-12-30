import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCalories, formatMacros, sumNutrition } from '@/api/diary';
import { foodNutrition, getFoods } from '@/api/foods';
import { createRecipe, getMealIngredients, getRecipe, updateRecipe } from '@/api/recipes';
import { AmountDialog } from '@/components/AmountDialog';
import { Button } from '@/components/Button';
import { EntryRow } from '@/components/EntryRow';
import { Input } from '@/components/Input';
import { removeIngredient, setIngredient, setIngredients, useIngredients } from '@/ingredients';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function RecipeForm() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { id, date, meal, quick } = useLocalSearchParams<{ id?: string; date?: string; meal?: string; quick?: string }>();
  const { data: foods = [], error, setError } = useLoad(getFoods);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string>();

  const ingredients = useIngredients().flatMap(({ foodId, quantityGrams }) => {
    const food = foods.find((other) => other.id === foodId);
    return food ? [{ food, grams: quantityGrams, nutrition: foodNutrition(food, quantityGrams) }] : [];
  });
  const total = sumNutrition(ingredients.map(({ nutrition }) => nutrition));
  const totalGrams = ingredients.reduce((sum, { grams }) => sum + grams, 0);
  const editing = ingredients.find(({ food }) => food.id === editingId);

  useEffect(() => {
    setIngredients([]);
    if (date) getMealIngredients(date, Number(meal)).then(setIngredients).catch((e: Error) => setError(e.message));
    if (!id) return;
    getRecipe(id)
      .then((recipe) => {
        setName(recipe.name);
        setIngredients(recipe.ingredients);
      })
      .catch((e: Error) => setError(e.message));
  }, [id, date, meal, setError]);

  const save = () => {
    const amounts = ingredients.map(({ food, grams }) => ({ foodId: food.id, quantityGrams: grams }));
    (id ? updateRecipe(id, name, amounts) : createRecipe(name, amounts)).then(() => router.back()).catch((e: Error) => setError(e.message));
  };

  return (
    <>
      <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <Input label="Name" value={name} onChangeText={setName} />
        {quick && <Text style={styles.muted}>Quick entries are left out, because they have no weight.</Text>}
        <View style={styles.group}>
          {ingredients.map(({ food, grams, nutrition }) => (
            <EntryRow
              key={food.id}
              title={food.name}
              detail={`${grams} g · ${formatCalories(nutrition)}`}
              onEdit={() => setEditingId(food.id)}
              onDelete={() => removeIngredient(food.id)}
            />
          ))}
        </View>
        <Button label="Add ingredient" variant="outlined" onPress={() => router.push({ pathname: '/log-food', params: { recipe: 'true' } })} />
        {totalGrams > 0 && (
          <View>
            <Text style={styles.text}>
              Total: {totalGrams} g · {formatCalories(total)}
            </Text>
            <Text style={styles.muted}>{formatMacros(total)}</Text>
          </View>
        )}
        {id && <Button label="Portions" variant="outlined" onPress={() => router.push({ pathname: '/portions', params: { id } })} />}
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Button label="Save" onPress={save} />
      </ScrollView>
      {editing && (
        <AmountDialog
          title={editing.food.name}
          unit="g"
          initial={editing.grams}
          portions={editing.food.portions}
          details={(grams) => formatCalories(foodNutrition(editing.food, grams))}
          error=""
          onSave={(grams) => {
            if (grams > 0) setIngredient(editing.food.id, grams);
            setEditingId(undefined);
          }}
          onClose={() => setEditingId(undefined)}
        />
      )}
    </>
  );
}
