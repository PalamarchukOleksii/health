import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseChart } from '@/api/charts';
import { formatSet, getExerciseProgress, getRecords } from '@/api/exercises';
import { Chart } from '@/components/Chart';
import { GlanceChartButton } from '@/components/GlanceChartButton';
import { PeriodChoice } from '@/components/PeriodChoice';
import { CHART_TYPES } from '@/glance';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function ExerciseProgressScreen() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const { data, error, refresh } = useLoad(useCallback(() => getExerciseProgress(id), [id]));
  const [days, setDays] = useState(90);

  const workouts = data?.at(0)?.workouts;
  const records = workouts && getRecords(workouts);
  const hasWeight = !!records && records.bestSet.weightKg > 0;

  const record = (title: string, value: string, startedAtUtc: string) => (
    <View style={styles.row}>
      <View>
        <Text style={styles.muted}>{title}</Text>
        <Text style={styles.heading}>{value}</Text>
      </View>
      <Text style={styles.muted}>{new Date(startedAtUtc).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]} refreshControl={<RefreshControl {...refresh} />}>
      <Stack.Screen options={{ title: name }} />
      {!!error && <Text style={styles.error}>{error}</Text>}
      {data?.length === 0 && <Text style={styles.muted}>Progress appears after your first done set. Warm-ups do not count.</Text>}
      {records && (
        <>
          <View style={[styles.card, { gap: 16 }]}>
            {record('Best set', formatSet(records.bestSet), records.bestSet.startedAtUtc)}
            {hasWeight && record('Estimated one-rep max', `${records.oneRepMax.oneRepMaxKg.toLocaleString()} kg`, records.oneRepMax.startedAtUtc)}
          </View>
          <PeriodChoice periods={CHART_TYPES.exerciseChart.periods} value={days} onChange={setDays} />
          <Chart {...exerciseChart(hasWeight ? 'Heaviest set' : 'Most reps', workouts, days)} />
          <Text style={styles.muted}>Warm-up sets do not count.</Text>
          <GlanceChartButton type="exerciseChart" days={days} exercise={[id, name]} />
        </>
      )}
    </ScrollView>
  );
}
