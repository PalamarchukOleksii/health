import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { createFood, getFood, toBarcode, updateFood } from '@/api/foods';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { Button } from '@/components/Button';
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
        <Input label="Name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} />
        <View style={styles.row}>
          <Input style={{ flex: 1 }} label="Barcode, optional" value={form.barcode} onChangeText={(barcode) => setForm({ ...form, barcode })} keyboardType="number-pad" />
          <Button label="Scan" compact onPress={() => setScanning(true)} />
        </View>
        {NUTRIENTS.map(({ key, label }) => (
          <Input key={key} label={`${label} per 100 g`} unit="g" value={form[key]} onChangeText={(value) => setForm({ ...form, [key]: value })} keyboardType="decimal-pad" />
        ))}
        {id && <Button label="Portions" variant="outlined" onPress={() => router.push({ pathname: '/portions', params: { id } })} />}
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Button label="Save" onPress={save} />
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
