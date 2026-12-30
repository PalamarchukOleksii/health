import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCalories, formatMacros } from '@/api/diary';
import { deleteFood, foodNutrition, getFoods, setFavorite, type Food } from '@/api/foods';
import { Button } from '@/components/Button';
import { Choice } from '@/components/Choice';
import { EntryRow } from '@/components/EntryRow';
import { Star } from '@/components/Star';
import { useStyles } from '@/styles';
import { useRefresh } from '@/useRefresh';

export default function Foods() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const [foods, setFoods] = useState<Food[]>([]);
  const [recipes, setRecipes] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      getFoods()
        .then((result) => {
          setFoods(result.filter((food) => food.isMine));
          setError('');
        })
        .catch((e: Error) => setError(e.message)),
    [],
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const refresh = useRefresh(load);
  const shown = foods.filter((food) => food.isRecipe === recipes);

  const run = (action: Promise<unknown>) =>
    action
      .then(load)
      .catch((e: Error) => setError(e.message));

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={{ padding: 16, gap: 2, paddingBottom: 16 + bottom }}
      data={shown}
      keyExtractor={(food) => food.id}
      {...refresh}
      ListHeaderComponent={
        <View style={styles.listHeader}>
          <Choice options={[{ value: false, label: 'Foods' }, { value: true, label: 'Recipes' }]} value={recipes} onChange={setRecipes} />
          <Button label={recipes ? 'Add recipe' : 'Add food'} onPress={() => router.push(recipes ? '/recipe' : '/food')} />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.muted}>Values per 100 g</Text>
        </View>
      }
      renderItem={({ item, index }) => (
        <EntryRow
          isFirst={index === 0}
          isLast={index === shown.length - 1}
          title={item.name}
          detail={`${formatCalories(item)}\n${formatMacros(foodNutrition(item, 100))}`}
          action={<Star name={item.name} isFavorite={item.isFavorite} onPress={() => run(setFavorite(item.id, !item.isFavorite))} />}
          onEdit={() => router.push({ pathname: recipes ? '/recipe' : '/food', params: { id: item.id } })}
          onDelete={() => run(deleteFood(item.id))}
        />
      )}
    />
  );
}
