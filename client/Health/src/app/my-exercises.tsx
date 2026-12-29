import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { deleteExercise, getExercises } from '@/api/exercises';
import { EntryRow } from '@/components/EntryRow';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function MyExercises() {
  const { styles } = useStyles();
  const { data: exercises = [], error, run, refresh } = useLoad(getExercises);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} refreshControl={<RefreshControl {...refresh} />}>
      <Pressable style={styles.button} accessibilityRole="button" onPress={() => router.push('/exercise')}>
        <Text style={styles.buttonText}>Add exercise</Text>
      </Pressable>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.list}>
        {exercises
          .filter((exercise) => exercise.userId)
          .map(({ id, name, muscle, equipment }) => (
            <EntryRow key={id} title={name} detail={`${muscle} · ${equipment}`} onDelete={() => run(deleteExercise(id))} />
          ))}
      </View>
    </ScrollView>
  );
}
