import { router } from 'expo-router';
import { useCallback } from 'react';
import { Text } from 'react-native';

import { getGoals } from '@/api/goals';
import { getWidgetData, GlanceWidget } from '@/components/GlanceWidget';
import { Pressable } from '@/components/Pressable';
import { TabScreen } from '@/components/TabScreen';
import { WIDGET_TYPES, type Widget } from '@/glance';
import { useSettings } from '@/settings';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

async function getData(widgets: Widget[]) {
  const [goals, results] = await Promise.all([getGoals(), Promise.all(widgets.map(getWidgetData))]);
  return { goals, results };
}

export default function AtAGlance() {
  const { styles } = useStyles();
  const { widgets } = useSettings();
  const { data, error, refresh } = useLoad(useCallback(() => getData(widgets), [widgets]));

  return (
    <TabScreen title="At a Glance" {...refresh}>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {widgets.map(({ id, type, days, shown }) => {
        if (!WIDGET_TYPES[type].data(days).some(({ key }) => shown.includes(key))) return null;
        const result = data?.results.find((other) => other.id === id && other.days === days);
        return result && <GlanceWidget key={id} shown={shown} data={result} goals={data?.goals} />;
      })}
      <Pressable accessibilityRole="button" onPress={() => router.push('/customize-glance')}>
        <Text style={styles.link}>Customize</Text>
      </Pressable>
    </TabScreen>
  );
}
