import { useState } from 'react';
import { TextInput } from 'react-native';

import { Dialog } from '@/components/Dialog';
import { useStyles } from '@/styles';

type Props = {
  title: string;
  label: string;
  initial?: number;
  error: string;
  onSave: (amount: number) => void;
  onClose: () => void;
};

export function AmountDialog({ title, label, initial, error, onSave, onClose }: Props) {
  const { colors, styles } = useStyles();
  const [amount, setAmount] = useState(initial ? String(initial) : '');

  return (
    <Dialog title={title} error={error} onSave={() => onSave(Number(amount))} onClose={onClose}>
      <TextInput style={styles.input} accessibilityLabel={label} placeholderTextColor={colors.placeholder} placeholder={label} value={amount} onChangeText={setAmount} keyboardType="number-pad" autoFocus />
    </Dialog>
  );
}
