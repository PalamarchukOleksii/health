import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pressable } from '@/components/Pressable';
import { useStyles } from '@/styles';

type Props = { title: string; refreshing?: boolean; onRefresh?: () => void; children?: ReactNode };

export function TabScreen({ title, refreshing = false, onRefresh, children }: Props) {
  const { colors, styles } = useStyles();

  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <ScrollView
        contentContainerStyle={[styles.pageContent, { flexGrow: 1 }]}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh && <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.row}>
          <Text style={styles.title}>{title}</Text>
          <Link href="/settings" asChild>
            <Pressable accessibilityLabel="Settings" hitSlop={12}>
              <SymbolView name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }} tintColor={colors.primary} />
            </Pressable>
          </Link>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
