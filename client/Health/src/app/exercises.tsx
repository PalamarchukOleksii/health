import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, SectionList, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addExercise } from '@/addedExercises';
import { EQUIPMENT, getExercises, MUSCLES, type Exercise } from '@/api/exercises';
import { Dropdown } from '@/components/Dropdown';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function Exercises() {
  const { colors, styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const { data: exercises = [], error, refresh } = useLoad(getExercises);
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
  const sections = [
    { title: 'My exercises', data: found.filter((exercise) => exercise.userId) },
    { title: 'Free Exercise DB', data: found.filter((exercise) => !exercise.userId) },
  ].filter(({ data }) => data.length > 0);

  return (
    <SectionList
      style={styles.page}
      contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 16 + bottom }}
      sections={sections}
      stickySectionHeadersEnabled={false}
      keyExtractor={(exercise) => exercise.id}
      keyboardShouldPersistTaps="handled"
      {...refresh}
      ListHeaderComponent={
        <View style={styles.listHeader}>
          <TextInput style={styles.input} placeholderTextColor={colors.placeholder} placeholder="Search exercises" value={search} onChangeText={setSearch} />
          <View style={styles.row}>
            <Dropdown label="All muscles" options={MUSCLES} value={muscle} onChange={setMuscle} />
            <Dropdown label="All equipment" options={EQUIPMENT} value={equipment} onChange={setEquipment} />
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push('/exercise')}>
            <Text style={styles.link}>Create exercise</Text>
          </Pressable>
          {!!error && <Text style={styles.error}>{error}</Text>}
        </View>
      }
      renderSectionHeader={({ section }) => <Text style={styles.heading}>{section.title}</Text>}
      renderItem={({ item }) => (
        <Pressable style={styles.card} accessibilityRole="button" onPress={() => select(item)}>
          <Text style={styles.text}>{item.name}</Text>
          <Text style={styles.muted}>
            {item.muscle} · {item.equipment}
          </Text>
        </Pressable>
      )}
    />
  );
}
