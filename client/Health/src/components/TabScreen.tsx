import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function TabScreen({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, padding: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 28 }}>{title}</Text>
        <Link href="/settings" asChild>
          <Pressable accessibilityLabel="Settings" hitSlop={12}>
            <SymbolView name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }} />
          </Pressable>
        </Link>
      </View>
      {children}
    </SafeAreaView>
  );
}
