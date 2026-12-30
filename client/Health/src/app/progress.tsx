import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FOOD_CHARTS, getChart, isFoodChart } from '@/api/charts';
import { Chart } from '@/components/Chart';
import { Choice } from '@/components/Choice';
import { GlanceChartButton } from '@/components/GlanceChartButton';
import { MuscleChart } from '@/components/MuscleChart';
import { PeriodChoice } from '@/components/PeriodChoice';
import { CHART_TYPES, type ChartType } from '@/glance';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

const FOOD_CHOICES = Object.entries(FOOD_CHARTS).map(([type, { title }]) => ({ value: type as ChartType, label: title }));

export default function Progress() {
  const { styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const params = useLocalSearchParams<{ type: ChartType }>();
  const [type, setType] = useState(params.type);
  const [days, setDays] = useState(30);
  const { data: chart, error, refresh } = useLoad(useCallback(() => getChart(type, days), [type, days]));

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]} refreshControl={<RefreshControl {...refresh} />}>
      <Stack.Screen options={{ title: CHART_TYPES[type].title }} />
      {isFoodChart(type) && <Choice options={FOOD_CHOICES} value={type} onChange={setType} />}
      <PeriodChoice periods={CHART_TYPES[type].periods} value={days} onChange={setDays} />
      {!!error && <Text style={styles.error}>{error}</Text>}
      {chart && ('muscles' in chart ? <MuscleChart {...chart} /> : <Chart {...chart} />)}
      <GlanceChartButton type={type} days={days} />
    </ScrollView>
  );
}
