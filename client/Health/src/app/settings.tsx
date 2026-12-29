import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { getHealth } from '@/api/health';
import { getEmail, setToken } from '@/session';
import { useStyles } from '@/styles';

export default function Settings() {
  const { styles } = useStyles();
  const [email] = useState(getEmail);
  const [status, setStatus] = useState('Loading...');

  useEffect(() => {
    getHealth()
      .then((health) => setStatus(health.status))
      .catch(() => setStatus('Unreachable'));
  }, []);

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.text}>Signed in as {email}</Text>
      </View>
      <View style={[styles.card, styles.row]}>
        <Text style={styles.text}>Server</Text>
        <Text style={styles.text}>{status}</Text>
      </View>
      <Pressable style={styles.button} accessibilityRole="button" onPress={() => setToken(null)}>
        <Text style={styles.buttonText}>Log out</Text>
      </Pressable>
    </View>
  );
}
