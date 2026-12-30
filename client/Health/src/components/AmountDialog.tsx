import { useState, type ReactNode } from 'react';
import { Text } from 'react-native';

import type { Portion } from '@/api/foods';
import { Dialog } from '@/components/Dialog';
import { Dropdown } from '@/components/Dropdown';
import { Input } from '@/components/Input';
import { toNumber } from '@/number';
import { useStyles } from '@/styles';

type Props = {
  title: string;
  unit: 'g' | 'ml';
  initial?: number;
  portions?: Portion[];
  details?: (amount: number) => string;
  action?: ReactNode;
  error: string;
  onSave: (amount: number) => void;
  onClose: () => void;
};

const portionLabel = ({ name, grams }: Portion) => `${name}, ${grams} g`;

export function AmountDialog({ title, unit, initial, portions = [], details, action, error, onSave, onClose }: Props) {
  const { styles } = useStyles();
  const [text, setText] = useState(initial ? String(initial) : '');
  const [label, setLabel] = useState('');

  const portion = portions.find((other) => portionLabel(other) === label);
  const amount = portion ? Math.round(toNumber(text) * portion.grams) || 0 : Number(text) || 0;

  const changePortion = (next: string) => {
    setLabel(next);
    setText(next ? '1' : String(amount || ''));
  };

  return (
    <Dialog title={title} error={error} onSave={() => onSave(amount)} onClose={onClose}>
      {portions.length > 0 && <Dropdown label="Grams" options={portions.map(portionLabel)} value={label} onChange={changePortion} />}
      <Input
        key={portion ? 'portion' : 'amount'}
        unit={portion ? undefined : unit}
        label={portion ? 'How many' : 'Amount'}
        value={text}
        onChangeText={setText}
        keyboardType={portion ? 'decimal-pad' : 'number-pad'}
        autoFocus
      />
      {details && <Text style={styles.muted}>{details(amount)}</Text>}
      {action}
    </Dialog>
  );
}
