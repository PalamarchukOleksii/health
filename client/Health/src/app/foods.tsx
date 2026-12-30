import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCalories, formatMacros } from '@/api/diary';
import { deleteFood, foodNutrition, getFoods, setFavorite, type Food } from '@/api/foods';
import { Button } from '@/components/Button';
import { EntryRow } from '@/components/EntryRow';
import { Star } from '@/components/Star';
import { useStyles } from '@/styles';
import { useRefresh } from '@/useRefresh';

export default function Foods() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const [foods, setFoods] = useState<Food[]>([]);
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

  const run = (action: Promise<unknown>) =>
    action
      .then(load)
      .catch((e: Error) => setError(e.message));

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={{ padding: 16, gap: 2, paddingBottom: 16 + bottom }}
      data={foods}
      keyExtractor={(food) => food.id}
      {...refresh}
      ListHeaderComponent={
        <View style={styles.listHeader}>
          <View style={[styles.row, { gap: 8 }]}>
            <Button style={{ flex: 1 }} label="Add food" onPress={() => router.push('/food')} />
            <Button style={{ flex: 1 }} label="Add recipe" variant="outlined" onPress={() => router.push('/recipe')} />
          </View>
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.muted}>Values per 100 g</Text>
        </View>
      }
      renderItem={({ item, index }) => (
        <EntryRow
          isFirst={index === 0}
          isLast={index === foods.length - 1}
          title={item.name}
          detail={`${formatCalories(item)}\n${formatMacros(foodNutrition(item, 100))}`}
          action={<Star name={item.name} isFavorite={item.isFavorite} onPress={() => run(setFavorite(item.id, !item.isFavorite))} />}
          onEdit={() => router.push({ pathname: item.isRecipe ? '/recipe' : '/food', params: { id: item.id } })}
          onDelete={() => run(deleteFood(item.id))}
        />
      )}
    />
  );
}
