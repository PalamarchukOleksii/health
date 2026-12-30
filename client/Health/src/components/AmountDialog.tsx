import { useState, type ReactNode } from 'react';
import { Text } from 'react-native';

import { Dialog } from '@/components/Dialog';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';

type Props = {
  title: string;
  unit: 'g' | 'ml';
  initial?: number;
  details?: (amount: number) => string;
  action?: ReactNode;
  error: string;
  onSave: (amount: number) => void;
  onClose: () => void;
};

export function AmountDialog({ title, unit, initial, details, action, error, onSave, onClose }: Props) {
  const { styles } = useStyles();
  const [amount, setAmount] = useState(initial ? String(initial) : '');

  return (
    <Dialog title={title} error={error} onSave={() => onSave(Number(amount))} onClose={onClose}>
      <Input unit={unit} label="Amount" value={amount} onChangeText={setAmount} keyboardType="number-pad" autoFocus />
      {details && <Text style={styles.muted}>{details(Number(amount) || 0)}</Text>}
      {action}
    </Dialog>
  );
}
