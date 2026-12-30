import { FieldGroup, Host, ListItem } from '@expo/ui';
import { router, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getHealth } from '@/api/health';
import { getEmail, setToken } from '@/session';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

const GROUPS: { title: string; links: { title: string; href: Href }[] }[] = [
  {
    title: 'Nutrition',
    links: [
      { title: 'Daily goals', href: '/goals' },
      { title: 'My foods', href: '/foods' },
      { title: 'Quick water amounts', href: '/quick-water' },
    ],
  },
  { title: 'Workouts', links: [{ title: 'My exercises', href: '/my-exercises' }] },
  {
    title: 'App',
    links: [
      { title: 'At a Glance', href: '/customize-glance' },
      { title: 'Edit and delete', href: '/entry-actions' },
    ],
  },
];

export default function Settings() {
  const { colors, styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const [email] = useState(getEmail);
  const { data: health, error } = useLoad(getHealth);

  // Android lists have no chevrons.
  const chevron = Platform.OS === 'ios' ? <SymbolView name="chevron.right" size={14} tintColor={colors.placeholder} /> : undefined;

  return (
    <View style={[styles.page, Platform.OS === 'android' && { paddingBottom: bottom }]}>
      <Host style={{ flex: 1 }}>
        <FieldGroup>
          {GROUPS.map(({ title, links }) => (
            <FieldGroup.Section key={title} title={title}>
              {links.map((link) => (
                <ListItem key={link.title} trailing={chevron} onPress={() => router.push(link.href)}>
                  {link.title}
                </ListItem>
              ))}
            </FieldGroup.Section>
          ))}
          <FieldGroup.Section title="Account">
            <ListItem supportingText={email}>Signed in as</ListItem>
            <ListItem supportingText={error ? 'Unreachable' : (health?.status ?? 'Loading...')}>Server</ListItem>
            <ListItem onPress={() => setToken(null)}>Log out</ListItem>
          </FieldGroup.Section>
        </FieldGroup>
      </Host>
    </View>
  );
}
