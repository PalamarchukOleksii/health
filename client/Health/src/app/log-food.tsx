import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCalories, formatMacros, MEALS, trackFood } from '@/api/diary';
import { foodNutrition, getFoods, toBarcode, type Food } from '@/api/foods';
import { AmountDialog } from '@/components/AmountDialog';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function LogFood() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const meal = Number(useLocalSearchParams<{ meal: string }>().meal);
  const { data: foods, error, setError, refresh } = useLoad(getFoods);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Food>();
  const [scanning, setScanning] = useState(false);

  const select = (food?: Food) => {
    setSelected(food);
    setError('');
  };

  const save = (food: Food, grams: number) =>
    trackFood(food.id, grams, meal)
      .then(() => router.back())
      .catch((e: Error) => setError(e.message));

  const scan = (text: string) => {
    setScanning(false);
    const barcode = toBarcode(text);
    const food = foods?.find((other) => other.barcode === barcode);
    if (food) {
      select(food);
    } else {
      // The search shows the new food after it is created.
      setSearch(barcode);
      router.push({ pathname: '/food', params: { barcode } });
    }
  };

  const text = search.trim().toLowerCase();
  const found = (foods ?? []).filter((food) => food.name.toLowerCase().includes(text) || food.barcode === toBarcode(text));
  const sections = [
    { title: 'My foods', data: found.filter((food) => food.isMine) },
    { title: 'Swiss Food Composition Database', data: found.filter((food) => !food.isMine) },
  ].filter(({ data }) => data.length > 0);

  return (
    <>
      <SectionList
        style={styles.page}
        contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 16 + bottom }}
        sections={sections}
        stickySectionHeadersEnabled={false}
        keyExtractor={(food) => food.id}
        keyboardShouldPersistTaps="handled"
        {...refresh}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.heading}>{MEALS[meal]}</Text>
            <View style={styles.row}>
              <Input style={{ flex: 1 }} placeholder="Name or barcode" value={search} onChangeText={setSearch} />
              <Pressable style={styles.button} accessibilityRole="button" disabled={!foods} onPress={() => setScanning(true)}>
                <Text style={styles.buttonText}>Scan</Text>
              </Pressable>
            </View>
            <View style={[styles.row, { justifyContent: 'center' }]}>
              <Pressable accessibilityRole="button" onPress={() => router.push('/food')}>
                <Text style={styles.link}>Create food</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/quick-food', params: { meal } })}>
                <Text style={styles.link}>Quick entry</Text>
              </Pressable>
            </View>
            {!!error && !selected && <Text style={styles.error}>{error}</Text>}
          </View>
        }
        renderSectionHeader={({ section }) => <Text style={styles.heading}>{section.title}</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.card} accessibilityRole="button" onPress={() => select(item)}>
            <Text style={styles.text}>{item.name}</Text>
            <Text style={styles.muted}>{formatCalories(item)} per 100 g</Text>
          </Pressable>
        )}
      />
      {scanning && <BarcodeScanner onScan={scan} onClose={() => setScanning(false)} />}
      {selected && (
        <AmountDialog
          title={selected.name}
          unit="g"
          details={(grams) => {
            const total = foodNutrition(selected, grams);
            return `${formatCalories(total)}\n${formatMacros(total)}`;
          }}
          error={error}
          onSave={(grams) => save(selected, grams)}
          onClose={() => select()}
        />
      )}
    </>
  );
}
