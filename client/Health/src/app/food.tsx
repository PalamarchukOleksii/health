import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { createFood, getFood, updateFood } from '@/api/foods';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

const NUTRIENTS = [
  { key: 'protein', label: 'Protein' },
  { key: 'carbohydrates', label: 'Carbs' },
  { key: 'fat', label: 'Fat' },
] as const;

export default function FoodForm() {
  const { styles } = useStyles();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [form, setForm] = useState({ name: '', protein: '', carbohydrates: '', fat: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getFood(id)
      .then(({ name, protein, carbohydrates, fat }) =>
        setForm({ name, protein: String(protein), carbohydrates: String(carbohydrates), fat: String(fat) }),
      )
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const save = () => {
    const food = {
      name: form.name,
      protein: toNumber(form.protein),
      carbohydrates: toNumber(form.carbohydrates),
      fat: toNumber(form.fat),
    };
    const amounts = [food.protein, food.carbohydrates, food.fat];
    const total = Number((food.protein + food.carbohydrates + food.fat).toFixed(4));

    if (amounts.some((amount) => !(amount >= 0)) || total > 100) {
      setError('Enter protein, carbs and fat in grams, up to 100 in total.');
      return;
    }

    (id ? updateFood(id, food) : createFood(food)).then(() => router.back()).catch((e: Error) => setError(e.message));
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={styles.field}>
        <Text style={styles.muted}>Name</Text>
        <TextInput style={styles.input} accessibilityLabel="Name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} />
      </View>
      {NUTRIENTS.map(({ key, label }) => (
        <View key={key} style={styles.field}>
          <Text style={styles.muted}>{label}, g per 100 g</Text>
          <TextInput style={styles.input} accessibilityLabel={`${label}, grams per 100 grams`} value={form[key]} onChangeText={(value) => setForm({ ...form, [key]: value })} keyboardType="decimal-pad" />
        </View>
      ))}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={styles.button} accessibilityRole="button" onPress={save}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
    </ScrollView>
  );
}
