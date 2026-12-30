import { Host, List, ListItem } from '@expo/ui';
import { router } from 'expo-router';
import { Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatSet, getExerciseProgress, getRecords } from '@/api/exercises';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

const getAll = () => getExerciseProgress();

export default function Records() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { data: exercises, error, load } = useLoad(getAll);

  return (
    <View style={[styles.page, Platform.OS === 'android' && { paddingBottom: bottom }]}>
      {!!error && <Text style={[styles.error, { padding: 16 }]}>{error}</Text>}
      {exercises?.length === 0 && <Text style={[styles.muted, { padding: 16 }]}>Records appear after your first done set. Warm-ups do not count.</Text>}
      <Host style={{ flex: 1 }}>
        <List onRefresh={load}>
          <List.ForEach data={exercises ?? []} keyExtractor={({ exerciseId }) => exerciseId}>
            {({ item: { exerciseId, exerciseName, workouts } }) => (
              <ListItem supportingText={formatSet(getRecords(workouts).bestSet)} onPress={() => router.push({ pathname: '/exercise-progress', params: { id: exerciseId, name: exerciseName } })}>
                {exerciseName}
              </ListItem>
            )}
          </List.ForEach>
        </List>
      </Host>
    </View>
  );
}
