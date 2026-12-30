import { useState } from 'react';
import { Text } from 'react-native';

import { exportData } from '@/api/auth';
import { Button } from '@/components/Button';
import { useStyles } from '@/styles';

export function ExportButton() {
  const { styles } = useStyles();
  const [exporting, setExporting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const run = () => {
    setExporting(true);
    setSaved(false);
    setError('');
    exportData()
      .then(setSaved)
      .catch((e: Error) => setError(e.message))
      .finally(() => setExporting(false));
  };

  return (
    <>
      <Button label="Export my data" variant="outlined" disabled={exporting} onPress={run} />
      {saved && <Text style={styles.muted}>Your data is saved in the folder you chose.</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </>
  );
}
