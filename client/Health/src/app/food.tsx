import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { createFood, getFood, toBarcode, updateFood } from '@/api/foods';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { Input } from '@/components/Input';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

const NUTRIENTS = [
  { key: 'protein', label: 'Protein' },
  { key: 'carbohydrates', label: 'Carbs' },
  { key: 'fat', label: 'Fat' },
] as const;

export default function FoodForm() {
  const { styles } = useStyles();
  const { id, barcode = '' } = useLocalSearchParams<{ id?: string; barcode?: string }>();
  const [form, setForm] = useState({ name: '', barcode, protein: '', carbohydrates: '', fat: '' });
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getFood(id)
      .then(({ name, barcode, protein, carbohydrates, fat }) =>
        setForm({ name, barcode: barcode ?? '', protein: String(protein), carbohydrates: String(carbohydrates), fat: String(fat) }),
      )
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const save = () => {
    const food = {
      name: form.name,
      barcode: toBarcode(form.barcode) || null,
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
    <>
      <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <View style={styles.field}>
          <Text style={styles.muted}>Name</Text>
          <Input accessibilityLabel="Name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} />
        </View>
        <View style={styles.field}>
          <Text style={styles.muted}>Barcode, optional</Text>
          <View style={styles.row}>
            <Input style={{ flex: 1 }} accessibilityLabel="Barcode" value={form.barcode} onChangeText={(text) => setForm({ ...form, barcode: text.replace(/\D/g, '') })} keyboardType="number-pad" />
            <Pressable style={styles.button} accessibilityRole="button" onPress={() => setScanning(true)}>
              <Text style={styles.buttonText}>Scan</Text>
            </Pressable>
          </View>
        </View>
        {NUTRIENTS.map(({ key, label }) => (
          <View key={key} style={styles.field}>
            <Text style={styles.muted}>{label} per 100 g</Text>
            <Input unit="g" accessibilityLabel={`${label}, grams per 100 grams`} value={form[key]} onChangeText={(value) => setForm({ ...form, [key]: value })} keyboardType="decimal-pad" />
          </View>
        ))}
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Pressable style={styles.button} accessibilityRole="button" onPress={save}>
          <Text style={styles.buttonText}>Save</Text>
        </Pressable>
      </ScrollView>
      {scanning && (
        <BarcodeScanner
          onScan={(barcode) => {
            setForm({ ...form, barcode });
            setScanning(false);
          }}
          onClose={() => setScanning(false)}
        />
      )}
    </>
  );
}
