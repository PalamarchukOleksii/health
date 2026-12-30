import { SymbolView } from 'expo-symbols';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/Pressable';
import { WidgetSettings } from '@/components/WidgetSettings';
import { WIDGET_TYPES, type WidgetType } from '@/glance';
import { addWidget, moveWidget, useSettings } from '@/settings';
import { useStyles } from '@/styles';

export default function CustomizeGlance() {
  const { colors, styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const { widgets } = useSettings();

  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.pageContent, { paddingBottom: 16 + bottom }]}>
      <View style={styles.list}>
        {widgets.map((widget, position) => (
          <WidgetSettings
            key={widget.id}
            widget={widget}
            actions={
              <>
                {position > 0 && (
                  <Pressable accessibilityRole="button" accessibilityLabel="Move up" hitSlop={8} onPress={() => moveWidget(position, position - 1)}>
                    <SymbolView name={{ ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' }} tintColor={colors.placeholder} />
                  </Pressable>
                )}
                {position < widgets.length - 1 && (
                  <Pressable accessibilityRole="button" accessibilityLabel="Move down" hitSlop={8} onPress={() => moveWidget(position, position + 1)}>
                    <SymbolView name={{ ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' }} tintColor={colors.placeholder} />
                  </Pressable>
                )}
              </>
            }
          />
        ))}
      </View>
      <Text style={styles.muted}>Add a widget</Text>
      <View style={[styles.row, { gap: 8 }]}>
        {(Object.keys(WIDGET_TYPES) as WidgetType[]).map((type) => (
          <Pressable key={type} style={styles.chip} accessibilityRole="button" onPress={() => addWidget(type)}>
            <Text style={styles.chipText}>+ {WIDGET_TYPES[type].title}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
