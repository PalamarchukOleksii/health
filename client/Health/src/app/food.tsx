import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { formatCalories } from '@/api/diary';
import { createFood, getFood, toBarcode, updateFood } from '@/api/foods';
import { goalCalories } from '@/api/goals';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { LabelScanner } from '@/components/LabelScanner';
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
  const [scanning, setScanning] = useState<'barcode' | 'label' | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getFood(id)
      .then(({ name, barcode, protein, carbohydrates, fat }) =>
        setForm({ name, barcode: barcode ?? '', protein: String(protein), carbohydrates: String(carbohydrates), fat: String(fat) }),
      )
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const calories = goalCalories({ proteinGrams: toNumber(form.protein), carbohydratesGrams: toNumber(form.carbohydrates), fatGrams: toNumber(form.fat) });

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
        <Input label="Name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} />
        <View style={styles.row}>
          <Input style={{ flex: 1 }} label="Barcode, optional" value={form.barcode} onChangeText={(barcode) => setForm({ ...form, barcode })} keyboardType="number-pad" />
          <Button label="Scan" compact onPress={() => setScanning('barcode')} />
        </View>
        <Button label="Scan label" variant="outlined" onPress={() => setScanning('label')} />
        {NUTRIENTS.map(({ key, label }) => (
          <Input key={key} label={`${label} per 100 g`} unit="g" value={form[key]} onChangeText={(value) => setForm({ ...form, [key]: value })} keyboardType="decimal-pad" />
        ))}
        <Text style={styles.text}>Calories per 100 g: {formatCalories({ calories: calories || 0 })}</Text>
        {id && <Button label="Portions" variant="outlined" onPress={() => router.push({ pathname: '/portions', params: { id } })} />}
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Button label="Save" onPress={save} />
      </ScrollView>
      {scanning === 'barcode' && (
        <BarcodeScanner
          onScan={(barcode) => {
            setForm({ ...form, barcode });
            setScanning(null);
          }}
          onClose={() => setScanning(null)}
        />
      )}
      {scanning === 'label' && (
        <LabelScanner
          onScan={(label) => {
            const missing = NUTRIENTS.filter(({ key }) => !label[key]).map(({ label }) => label.toLowerCase());
            setForm({ ...form, ...label });
            setError(missing.length ? `Could not read ${missing.join(' and ')}. Enter it yourself.` : '');
            setScanning(null);
          }}
          onError={(message) => {
            setError(message);
            setScanning(null);
          }}
          onClose={() => setScanning(null)}
        />
      )}
    </>
  );
}
