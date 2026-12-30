import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FOOD_CHARTS, getChart, isFoodChart } from '@/api/charts';
import { Chart } from '@/components/Chart';
import { Choice } from '@/components/Choice';
import { GlanceChartButton } from '@/components/GlanceChartButton';
import { MuscleChart } from '@/components/MuscleChart';
import { PeriodChoice } from '@/components/PeriodChoice';
import { Records } from '@/components/Records';
import { CHART_TYPES, type ChartType } from '@/glance';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

const FOOD_CHOICES = Object.entries(FOOD_CHARTS).map(([type, { title }]) => ({ value: type as ChartType, label: title }));
const WORKOUT_CHOICES: { value: ChartType; label: string }[] = [
  { value: 'muscleChart', label: 'Muscles' },
  { value: 'exerciseChart', label: 'Records' },
];

export default function Progress() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ type: ChartType }>();
  const [type, setType] = useState(params.type);
  const isRecords = type === 'exerciseChart';
  const choices = isFoodChart(type) ? FOOD_CHOICES : WORKOUT_CHOICES.some(({ value }) => value === type) ? WORKOUT_CHOICES : undefined;

  return (
    <View style={[styles.page, isRecords && Platform.OS === 'android' && { paddingBottom: bottom }]}>
      <Stack.Screen options={{ title: isRecords ? 'Personal records' : CHART_TYPES[type].title }} />
      {choices && (
        <View style={{ padding: 16, paddingBottom: isRecords ? 16 : 0 }}>
          <Choice options={choices} value={type} onChange={setType} />
        </View>
      )}
      {isRecords ? <Records /> : <ChartPage type={type} />}
    </View>
  );
}

function ChartPage({ type }: { type: ChartType }) {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const [days, setDays] = useState(30);
  const { data: chart, error, refresh } = useLoad(useCallback(() => getChart(type, days), [type, days]));

  return (
    <ScrollView contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]} refreshControl={<RefreshControl {...refresh} />}>
      <PeriodChoice periods={CHART_TYPES[type].periods} value={days} onChange={setDays} />
      {!!error && <Text style={styles.error}>{error}</Text>}
      {chart && ('muscles' in chart ? <MuscleChart {...chart} /> : <Chart {...chart} />)}
      <GlanceChartButton type={type} days={days} />
    </ScrollView>
  );
}
