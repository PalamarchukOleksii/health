import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { getHealth } from '@/api/health';
import { styles } from '@/styles';

export default function Settings() {
  const [status, setStatus] = useState('Loading...');

  useEffect(() => {
    getHealth()
      .then((health) => setStatus(health.status))
      .catch(() => setStatus('Unreachable'));
  }, []);

  return (
    <View style={styles.screen}>
      <View style={[styles.card, styles.row]}>
        <Text style={styles.text}>Server</Text>
        <Text style={styles.text}>{status}</Text>
      </View>
    </View>
  );
}
