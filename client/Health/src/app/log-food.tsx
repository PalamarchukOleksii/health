import { Host, List, ListItem, Text as NativeText } from '@expo/ui';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCalories, formatMacros, MEALS, trackFood } from '@/api/diary';
import { foodNutrition, getFoods, setFavorite, toBarcode, type Food } from '@/api/foods';
import { AmountDialog } from '@/components/AmountDialog';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { Button } from '@/components/Button';
import { ListStar } from '@/components/ListStar';
import { Pressable } from '@/components/Pressable';
import { dayLabel } from '@/day';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function LogFood() {
  const { colors, styles, searchBar } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ meal: string; daysAgo: string }>();
  const meal = Number(params.meal);
  const daysAgo = Number(params.daysAgo);
  const { data: foods, error, setError, load } = useLoad(getFoods);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Food>();
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState('');

  const select = (food?: Food) => {
    setSelected(food);
    setError('');
  };

  const save = (food: Food, grams: number) =>
    trackFood(food.id, grams, meal, daysAgo)
      .then(() => router.back())
      .catch((e: Error) => setError(e.message));

  const toggleFavorite = ({ id, isFavorite }: Food) =>
    setFavorite(id, !isFavorite)
      .then(() => {
        setSelected((food) => food && { ...food, isFavorite: !isFavorite });
        return load();
      })
      .catch((e: Error) => setError(e.message));

  const scan = (text: string) => {
    setScanning(false);
    const barcode = toBarcode(text);
    setScanned(barcode);
    if (!foods?.some((food) => food.barcode === barcode)) router.push({ pathname: '/food', params: { barcode } });
  };

  // Opens the scanned food, also when it was created after the scan.
  useEffect(() => {
    const food = scanned && foods?.find((other) => other.barcode === scanned);
    if (!food) return;
    setScanned('');
    setSelected(food);
  }, [foods, scanned]);

  const text = search.trim().toLowerCase();
  const found = (foods ?? []).filter((food) => food.name.toLowerCase().includes(text) || food.barcode === toBarcode(text));
  // Searching shows every food once.
  const known = text ? [] : found;
  const recent = known.filter((food) => food.lastLoggedAtUtc && !food.isFavorite).sort((a, b) => b.lastLoggedAtUtc.localeCompare(a.lastLoggedAtUtc));
  const rows = [
    { title: 'Favourites', data: known.filter((food) => food.isFavorite) },
    { title: 'Recent', data: recent.slice(0, 10) },
    { title: 'My foods', data: found.filter((food) => food.isMine) },
    { title: 'Swiss Food Composition Database', data: found.filter((food) => !food.isMine) },
  ].flatMap(({ title, data }) => (data.length > 0 ? [{ key: title, title, food: undefined }, ...data.map((food) => ({ key: `${title} ${food.id}`, title, food }))] : []));

  return (
    <View style={[styles.page, Platform.OS === 'android' && { paddingBottom: bottom }]}>
      <Stack.Screen
        options={{
          title: daysAgo === 0 ? MEALS[meal] : `${MEALS[meal]}, ${dayLabel(daysAgo)}`,
          headerSearchBarOptions: { ...searchBar, placeholder: 'Name or barcode', onChangeText: ({ nativeEvent }) => setSearch(nativeEvent.text) },
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Scan barcode" hitSlop={12} disabled={!foods} onPress={() => setScanning(true)}>
              <SymbolView name={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }} tintColor={colors.primary} />
            </Pressable>
          ),
        }}
      />
      {!!error && !selected && <Text style={[styles.error, { padding: 16 }]}>{error}</Text>}
      <Host style={{ flex: 1 }}>
        <List onRefresh={load}>
          <ListItem onPress={() => router.push('/food')}>
            <NativeText textStyle={{ color: colors.primary }}>Create food</NativeText>
          </ListItem>
          <ListItem onPress={() => router.push({ pathname: '/quick-food', params: { meal, daysAgo } })}>
            <NativeText textStyle={{ color: colors.primary }}>Quick entry</NativeText>
          </ListItem>
          <List.ForEach data={rows} keyExtractor={({ key }) => key}>
            {({ item: { title, food } }) =>
              food ? (
                <ListItem
                  supportingText={`${formatCalories(food)} per 100 g`}
                  trailing={<ListStar name={food.name} isFavorite={food.isFavorite} onPress={() => toggleFavorite(food)} />}
                  onPress={() => select(food)}>
                  {food.name}
                </ListItem>
              ) : (
                <ListItem>
                  <NativeText textStyle={{ fontWeight: 'bold' }}>{title}</NativeText>
                </ListItem>
              )
            }
          </List.ForEach>
        </List>
      </Host>
      {scanning && <BarcodeScanner onScan={scan} onClose={() => setScanning(false)} />}
      {selected && (
        <AmountDialog
          title={selected.name}
          unit="g"
          details={(grams) => {
            const total = foodNutrition(selected, grams);
            return `${formatCalories(total)}\n${formatMacros(total)}`;
          }}
          action={<Button variant="text" label={selected.isFavorite ? 'Remove from favourites' : 'Add to favourites'} onPress={() => toggleFavorite(selected)} />}
          error={error}
          onSave={(grams) => save(selected, grams)}
          onClose={() => select()}
        />
      )}
    </View>
  );
}
