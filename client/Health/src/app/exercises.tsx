import { Host, List, ListItem, Text as NativeText } from '@expo/ui';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addExercise } from '@/addedExercises';
import { EQUIPMENT, getExercises, MUSCLES, type Exercise } from '@/api/exercises';
import { Dropdown } from '@/components/Dropdown';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function Exercises() {
  const { colors, styles, searchBar } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const { data: exercises = [], error, load } = useLoad(getExercises);
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState('');
  const [equipment, setEquipment] = useState('');

  const select = ({ id, name }: Exercise) => {
    addExercise({ workoutId, exerciseId: id, exerciseName: name });
    router.back();
  };

  const found = exercises.filter(
    (exercise) =>
      exercise.name.toLowerCase().includes(search.trim().toLowerCase()) && (!muscle || exercise.muscle === muscle) && (!equipment || exercise.equipment === equipment),
  );
  const rows = [
    { title: 'My exercises', data: found.filter((exercise) => exercise.userId) },
    { title: 'Free Exercise DB', data: found.filter((exercise) => !exercise.userId) },
  ].flatMap(({ title, data }) => (data.length > 0 ? [title, ...data] : []));

  return (
    <View style={[styles.page, Platform.OS === 'android' && { paddingBottom: bottom }]}>
      <Stack.Screen options={{ headerSearchBarOptions: { ...searchBar, placeholder: 'Search exercises', onChangeText: ({ nativeEvent }) => setSearch(nativeEvent.text) } }} />
      <View style={[styles.row, { paddingHorizontal: 16, paddingVertical: 8 }]}>
        <Dropdown label="All muscles" options={MUSCLES} value={muscle} onChange={setMuscle} />
        <Dropdown label="All equipment" options={EQUIPMENT} value={equipment} onChange={setEquipment} />
      </View>
      {!!error && <Text style={[styles.error, { padding: 16 }]}>{error}</Text>}
      <Host style={{ flex: 1 }}>
        <List onRefresh={load}>
          <ListItem onPress={() => router.push('/exercise')}>
            <NativeText textStyle={{ color: colors.primary }}>Create exercise</NativeText>
          </ListItem>
          <List.ForEach data={rows} keyExtractor={(row) => (typeof row === 'string' ? row : row.id)}>
            {({ item }) =>
              typeof item === 'string' ? (
                <ListItem>
                  <NativeText textStyle={{ fontWeight: 'bold' }}>{item}</NativeText>
                </ListItem>
              ) : (
                <ListItem supportingText={`${item.muscle} · ${item.equipment}`} onPress={() => select(item)}>
                  {item.name}
                </ListItem>
              )
            }
          </List.ForEach>
        </List>
      </Host>
    </View>
  );
}
