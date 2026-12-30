import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCalories } from '@/api/diary';
import { deleteFood, getFoods, type Food } from '@/api/foods';
import { EntryRow } from '@/components/EntryRow';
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

  const remove = (id: string) =>
    deleteFood(id)
      .then(load)
      .catch((e: Error) => setError(e.message));

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 16 + bottom }}
      data={foods}
      keyExtractor={(food) => food.id}
      {...refresh}
      ListHeaderComponent={
        <View style={styles.listHeader}>
          <Pressable style={styles.button} accessibilityRole="button" onPress={() => router.push('/food')}>
            <Text style={styles.buttonText}>Add food</Text>
          </Pressable>
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.muted}>Values per 100 g</Text>
        </View>
      }
      renderItem={({ item }) => (
        <EntryRow
          title={item.name}
          detail={`${formatCalories(item)} · Protein ${item.protein} · Carbs ${item.carbohydrates} · Fat ${item.fat}`}
          onEdit={() => router.push({ pathname: '/food', params: { id: item.id } })}
          onDelete={() => remove(item.id)}
        />
      )}
    />
  );
}
