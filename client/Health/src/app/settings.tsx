import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { getHealth } from '@/api/health';
import { getEmail, setToken } from '@/session';
import { useStyles } from '@/styles';
import { useRefresh } from '@/useRefresh';

const LINKS = [
  { title: 'Daily goals', href: '/goals' },
  { title: 'My foods', href: '/foods' },
  { title: 'My exercises', href: '/my-exercises' },
  { title: 'Quick water amounts', href: '/quick-water' },
  { title: 'At a Glance', href: '/customize-glance' },
  { title: 'Edit and delete', href: '/entry-actions' },
] as const;

export default function Settings() {
  const { colors, styles } = useStyles();
  const [email] = useState(getEmail);
  const [status, setStatus] = useState('Loading...');

  const load = useCallback(
    () =>
      getHealth()
        .then((health) => setStatus(health.status))
        .catch(() => setStatus('Unreachable')),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useRefresh(load);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} refreshControl={<RefreshControl {...refresh} />}>
      <View style={styles.card}>
        <Text style={styles.text}>Signed in as {email}</Text>
      </View>
      {LINKS.map(({ title, href }) => (
        <Pressable key={href} style={[styles.card, styles.row]} accessibilityRole="button" onPress={() => router.push(href)}>
          <Text style={styles.text}>{title}</Text>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={colors.placeholder} />
        </Pressable>
      ))}
      <View style={[styles.card, styles.row]}>
        <Text style={styles.text}>Server</Text>
        <Text style={styles.text}>{status}</Text>
      </View>
      <Pressable style={styles.button} accessibilityRole="button" onPress={() => setToken(null)}>
        <Text style={styles.buttonText}>Log out</Text>
      </Pressable>
    </ScrollView>
  );
}
