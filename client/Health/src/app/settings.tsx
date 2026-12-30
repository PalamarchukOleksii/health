import { FieldGroup, Host, ListItem } from '@expo/ui';
import { router, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { logout } from '@/api/auth';
import { getHealth } from '@/api/health';
import { ChangePasswordDialog } from '@/components/ChangePasswordDialog';
import { DeleteAccountDialog } from '@/components/DeleteAccountDialog';
import { getServer } from '@/server';
import { getUsername } from '@/session';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

const GROUPS: { title: string; links: { title: string; href: Href }[] }[] = [
  { title: 'Goals', links: [{ title: 'Weight, water and nutrients', href: '/goals' }] },
  {
    title: 'Food and water',
    links: [
      { title: 'My foods and recipes', href: '/foods' },
      { title: 'Quick water amounts', href: '/quick-water' },
    ],
  },
  { title: 'Workouts', links: [{ title: 'My exercises', href: '/my-exercises' }] },
  {
    title: 'App',
    links: [
      { title: 'At a Glance', href: '/customize-glance' },
      { title: 'Theme', href: '/theme' },
      { title: 'Edit and delete', href: '/entry-actions' },
    ],
  },
];

export default function Settings() {
  const { colors, styles } = useStyles();
  const { bottom } = useSafeAreaInsets();
  const [username] = useState(getUsername);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { data: health, error } = useLoad(getHealth);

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
          <FieldGroup.Section title="Server">
            <ListItem supportingText={error ? 'Unreachable' : (health?.status ?? 'Loading...')}>{getServer()}</ListItem>
          </FieldGroup.Section>
          <FieldGroup.Section title="Account">
            <ListItem supportingText={username}>Signed in as</ListItem>
            <ListItem onPress={() => setChangingPassword(true)}>Change password</ListItem>
            <ListItem trailing={chevron} onPress={() => router.push('/export')}>
              Export my data
            </ListItem>
            <ListItem onPress={logout}>Log out</ListItem>
            <ListItem onPress={() => setDeleting(true)}>Delete account</ListItem>
          </FieldGroup.Section>
        </FieldGroup>
      </Host>
      {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
      {deleting && <DeleteAccountDialog onClose={() => setDeleting(false)} />}
    </View>
  );
}
