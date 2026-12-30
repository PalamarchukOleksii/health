import { useState } from 'react';
import { Text } from 'react-native';

import { deleteAccount } from '@/api/auth';
import { Dialog } from '@/components/Dialog';
import { ExportButton } from '@/components/ExportButton';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';

export function DeleteAccountDialog({ onClose }: { onClose: () => void }) {
  const { styles } = useStyles();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <Dialog title="Delete account" saveLabel="Delete" error={error} onSave={() => deleteAccount(password).catch((e: Error) => setError(e.message))} onClose={onClose}>
      <Text style={styles.text}>Your account and everything you logged are deleted. This cannot be undone. You can export your data first.</Text>
      <ExportButton />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
    </Dialog>
  );
}
