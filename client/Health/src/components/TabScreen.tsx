import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStyles } from '@/styles';

export function TabScreen({ title, children }: { title: string; children?: ReactNode }) {
  const { colors, styles } = useStyles();

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        <Link href="/settings" asChild>
          <Pressable accessibilityLabel="Settings" hitSlop={12}>
            <SymbolView name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }} tintColor={colors.primary} />
          </Pressable>
        </Link>
      </View>
      {children}
    </SafeAreaView>
  );
}
