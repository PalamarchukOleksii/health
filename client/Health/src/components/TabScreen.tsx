import type { ReactNode } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { useStyles } from '@/styles';

type Props = { refreshing: boolean; onRefresh: () => void; children: ReactNode };

export function TabScreen({ children, ...refresh }: Props) {
  const { styles } = useStyles();

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.pageContent, { flexGrow: 1 }]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl {...refresh} />}>
      {children}
    </ScrollView>
  );
}
