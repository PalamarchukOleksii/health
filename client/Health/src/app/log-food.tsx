import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCalories, formatMacros, MEALS, trackFood } from '@/api/diary';
import { foodNutrition, getFoods, type Food } from '@/api/foods';
import { AmountDialog } from '@/components/AmountDialog';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function LogFood() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const meal = Number(useLocalSearchParams<{ meal: string }>().meal);
  const { data: foods = [], error, setError, refresh } = useLoad(getFoods);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Food>();

  const select = (food?: Food) => {
    setSelected(food);
    setError('');
  };

  const save = (food: Food, grams: number) =>
    trackFood(food.id, grams, meal)
      .then(() => router.back())
      .catch((e: Error) => setError(e.message));

  const found = foods.filter((food) => food.name.toLowerCase().includes(search.trim().toLowerCase()));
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
            <Input placeholder="Search foods" value={search} onChangeText={setSearch} />
            <Pressable accessibilityRole="button" onPress={() => router.push('/food')}>
              <Text style={styles.link}>Create food</Text>
            </Pressable>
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
