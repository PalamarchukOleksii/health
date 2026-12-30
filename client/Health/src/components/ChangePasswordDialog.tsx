import { useState } from 'react';
import { Text } from 'react-native';

import { changePassword } from '@/api/auth';
import { Dialog } from '@/components/Dialog';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';

export function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const { styles } = useStyles();
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <Dialog title="Change password" error={error} onSave={() => changePassword(password, newPassword).then(onClose).catch((e: Error) => setError(e.message))} onClose={onClose}>
      <Text style={styles.text}>This logs you out on your other devices.</Text>
      <Input label="Current password" value={password} onChangeText={setPassword} secureTextEntry />
      <Input label="New password" value={newPassword} onChangeText={setNewPassword} secureTextEntry />
    </Dialog>
  );
}
