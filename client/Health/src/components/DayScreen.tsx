import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { TabScreen } from '@/components/TabScreen';
import { dayLabel } from '@/day';
import { useStyles } from '@/styles';

type Props = {
  title: string;
  icon: SymbolViewProps['name'];
  value: string;
  daysAgo: number;
  goTo: (daysAgo: number) => void;
  refresh: { refreshing: boolean; onRefresh: () => void };
  children: ReactNode;
};

export function DayScreen({ title, icon, value, daysAgo, goTo, refresh, children }: Props) {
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
            <Pressable accessibilityRole="button" accessibilityLabel="Previous day" hitSlop={16} onPress={() => goTo(daysAgo + 1)}>
              <SymbolView name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} size={32} tintColor={colors.onHighlight} />
            </Pressable>
            <View style={styles.heroContent}>
              <SymbolView name={icon} size={32} tintColor={colors.onHighlight} />
              <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit>
                {value}
              </Text>
              <Text style={styles.heroText}>{dayLabel(daysAgo)}</Text>
            </View>
            <Pressable style={{ opacity: daysAgo === 0 ? 0.3 : 1 }} accessibilityRole="button" accessibilityLabel="Next day" hitSlop={16} disabled={daysAgo === 0} onPress={() => goTo(daysAgo - 1)}>
              <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={32} tintColor={colors.onHighlight} />
            </Pressable>
          </View>
          {children}
        </View>
      </GestureDetector>
    </TabScreen>
  );
}
