import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { formatCalories, getFoodIntake, trackQuickFood, updateQuickFood } from '@/api/diary';
import { goalCalories, NUTRIENTS } from '@/api/goals';
import { Input } from '@/components/Input';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

export default function QuickFoodForm() {
  const { styles } = useStyles();
  const { id, meal } = useLocalSearchParams<{ id?: string; meal?: string }>();
  const [form, setForm] = useState({ name: '', proteinGrams: '', carbohydratesGrams: '', fatGrams: '' });
  const [mealType, setMealType] = useState(Number(meal));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getFoodIntake(id)
      .then(({ foodName, proteinGrams, carbohydratesGrams, fatGrams, mealType }) => {
        setForm({ name: foodName, proteinGrams: String(proteinGrams), carbohydratesGrams: String(carbohydratesGrams), fatGrams: String(fatGrams) });
        setMealType(mealType);
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const nutrients = {
    proteinGrams: toNumber(form.proteinGrams),
    carbohydratesGrams: toNumber(form.carbohydratesGrams),
    fatGrams: toNumber(form.fatGrams),
  };
  const calories = goalCalories(nutrients);

  const save = () => {
    if (!(calories > 0)) {
      setError('Enter protein, carbs or fat in grams.');
      return;
    }

    const entry = { ...nutrients, name: form.name.trim() || 'Quick entry', mealType };
    (id ? updateQuickFood(id, entry) : trackQuickFood(entry)).then(() => router.dismissTo('/diary')).catch((e: Error) => setError(e.message));
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={styles.field}>
        <Text style={styles.muted}>Name, optional</Text>
        <Input accessibilityLabel="Name" placeholder="Quick entry" value={form.name} onChangeText={(name) => setForm({ ...form, name })} />
      </View>
      {NUTRIENTS.map(({ key, label }) => (
        <View key={key} style={styles.field}>
          <Text style={styles.muted}>{label} in the whole meal</Text>
          <Input unit="g" accessibilityLabel={`${label} in grams`} value={form[key]} onChangeText={(value) => setForm({ ...form, [key]: value })} keyboardType="decimal-pad" />
        </View>
      ))}
      <Text style={styles.text}>Total: {formatCalories({ calories: calories || 0 })}</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={styles.button} accessibilityRole="button" onPress={save}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
    </ScrollView>
  );
}
