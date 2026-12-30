import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { Pressable } from '@/components/Pressable';
import { useStyles } from '@/styles';

// Gives a tab the header of the phone, with settings in it.
export function TabStack({ title }: { title: string }) {
  const { colors, header } = useStyles();

  return (
    <Stack screenOptions={header}>
      <Stack.Screen
        name="index"
        options={{
          title,
          headerLargeTitleEnabled: true,
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Settings" hitSlop={12} onPress={() => router.push('/settings')}>
              <SymbolView name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} tintColor={colors.primary} />
            </Pressable>
          ),
        }}
      />
    </Stack>
  );
}
