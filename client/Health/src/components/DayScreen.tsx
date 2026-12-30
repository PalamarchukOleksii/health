import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { Metric } from '@/components/Metric';
import { Pressable } from '@/components/Pressable';
import { TabScreen } from '@/components/TabScreen';
import { dayLabel } from '@/day';
import { useStyles } from '@/styles';

type Props = {
  title: string;
  icon: SymbolViewProps['name'];
  total: number;
  goal?: number | null;
  unit: string;
  summary?: ReactNode;
  daysAgo: number;
  goTo: (daysAgo: number) => void;
  refresh: { refreshing: boolean; onRefresh: () => void };
  children: ReactNode;
};

export function DayScreen({ title, icon, total, goal, unit, summary, daysAgo, goTo, refresh, children }: Props) {
  const { colors, styles } = useStyles();

  const swipe = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-20, 20],
    failOffsetY: [-15, 15], // leave vertical movement to scrolling
    onDeactivate: ({ canceled, translationX }) => {
      if (canceled) return;
      if (translationX > 60) goTo(daysAgo + 1);
      if (translationX < -60 && daysAgo > 0) goTo(daysAgo - 1);
    },
  });

  return (
    <TabScreen title={title} {...refresh}>
      <GestureDetector gesture={swipe}>
        <View style={{ flexGrow: 1, gap: 16 }}>
          <View style={styles.hero}>
            <View style={styles.row}>
              <Pressable accessibilityRole="button" accessibilityLabel="Previous day" hitSlop={16} onPress={() => goTo(daysAgo + 1)}>
                <SymbolView name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} size={28} tintColor={colors.onHighlight} />
              </Pressable>
              <Text style={styles.heroText}>{dayLabel(daysAgo)}</Text>
              <Pressable style={{ opacity: daysAgo === 0 ? 0.3 : 1 }} accessibilityRole="button" accessibilityLabel="Next day" hitSlop={16} disabled={daysAgo === 0} onPress={() => goTo(daysAgo - 1)}>
                <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={28} tintColor={colors.onHighlight} />
              </Pressable>
            </View>
            <Metric icon={icon} total={total} goal={goal} unit={unit} size={200} />
            {summary}
          </View>
          {children}
        </View>
      </GestureDetector>
    </TabScreen>
  );
}
