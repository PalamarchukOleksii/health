import { ScrollView, Text } from 'react-native';

import type { Theme } from '@/api/settings';
import { Choice } from '@/components/Choice';
import { changeSettings, useSettings } from '@/settings';
import { useStyles } from '@/styles';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function ThemeSettings() {
  const { styles } = useStyles();
  const { theme = 'system' } = useSettings();

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Choice options={THEMES} value={theme} onChange={(value) => changeSettings({ theme: value })} />
      <Text style={styles.muted}>System follows the theme of your phone.</Text>
    </ScrollView>
  );
}
