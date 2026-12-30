import { router } from 'expo-router';
import { useCallback } from 'react';
import { Text } from 'react-native';

import { getGoals, goalsOn } from '@/api/goals';
import { Button } from '@/components/Button';
import { getWidgetData, GlanceWidget } from '@/components/GlanceWidget';
import { TabScreen } from '@/components/TabScreen';
import { isChart, WIDGET_TYPES, type Widget } from '@/glance';
import { useSettings } from '@/settings';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

async function getData(widgets: Widget[]) {
  const [history, results] = await Promise.all([getGoals(), Promise.all(widgets.map(getWidgetData))]);
  return { goals: goalsOn(history), results };
}

export default function AtAGlance() {
  const { styles } = useStyles();
  const { widgets } = useSettings();
  const { data, error, refresh } = useLoad(useCallback(() => getData(widgets), [widgets]));

  return (
    <TabScreen {...refresh}>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {widgets.map(({ id, type, days, shown }) => {
        if (!isChart(type) && !WIDGET_TYPES[type].data(days).some(({ key }) => shown.includes(key))) return null;
        const result = data?.results.find((other) => other.id === id && other.days === days);
        return result && <GlanceWidget key={id} shown={shown} data={result} goals={data?.goals} />;
      })}
      <Button variant="text" label="Customize" onPress={() => router.push('/customize-glance')} />
    </TabScreen>
  );
}
