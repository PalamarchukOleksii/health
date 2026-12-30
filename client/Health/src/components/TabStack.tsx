import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import type { ChartType } from '@/glance';
import { useStyles } from '@/styles';

export function TabStack({ title, chart }: { title: string; chart?: ChartType }) {
  const { colors, header } = useStyles();

  return (
    <Stack screenOptions={header}>
      <Stack.Screen
        name="index"
        options={{
          title,
          headerLargeTitleEnabled: true,
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 20 }}>
              {chart && (
                <Pressable accessibilityRole="button" accessibilityLabel={`${title} charts`} hitSlop={10} onPress={() => router.push({ pathname: '/progress', params: { type: chart } })}>
                  <SymbolView name={{ ios: 'chart.bar.xaxis', android: 'bar_chart', web: 'bar_chart' }} tintColor={colors.primary} />
                </Pressable>
              )}
              <Pressable accessibilityRole="button" accessibilityLabel="Settings" hitSlop={10} onPress={() => router.push('/settings')}>
                <SymbolView name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} tintColor={colors.primary} />
              </Pressable>
            </View>
          ),
        }}
      />
    </Stack>
  );
}
