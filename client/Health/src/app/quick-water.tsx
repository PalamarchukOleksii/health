import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { AmountDialog } from '@/components/AmountDialog';
import { Button } from '@/components/Button';
import { EntryRow } from '@/components/EntryRow';
import { setQuickWater, useQuickWater } from '@/quickWater';
import { useStyles } from '@/styles';

export default function QuickWater() {
  const { styles } = useStyles();
  const amounts = useQuickWater();
  // 0 is a new amount.
  const [editing, setEditing] = useState<number>();
  const [error, setError] = useState('');

  const edit = (amount?: number) => {
    setEditing(amount);
    setError('');
  };

  const save = (ml: number) => {
    if (!Number.isInteger(ml) || ml < 1) {
      setError('Enter a whole number of ml.');
      return;
    }
    setQuickWater([...amounts.filter((amount) => amount !== editing), ml]);
    edit();
  };

  return (
    <>
      <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
        <Button label="Add amount" onPress={() => edit(0)} />
        <View style={styles.list}>
          {amounts.map((ml) => (
            <EntryRow key={ml} title={`${ml} ml`} onEdit={() => edit(ml)} onDelete={() => setQuickWater(amounts.filter((amount) => amount !== ml))} />
          ))}
        </View>
      </ScrollView>
      {editing !== undefined && <AmountDialog title="Quick amount" unit="ml" initial={editing} error={error} onSave={save} onClose={() => edit()} />}
    </>
  );
}
