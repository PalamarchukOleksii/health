import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { getHealth } from '@/api/health';

export default function Settings() {
  const [status, setStatus] = useState('Loading...');

  useEffect(() => {
    getHealth()
      .then((health) => setStatus(health.status))
      .catch(() => setStatus('Unreachable'));
  }, []);

  return <Text>Server: {status}</Text>;
}
