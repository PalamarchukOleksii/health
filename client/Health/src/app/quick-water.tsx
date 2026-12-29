import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { AmountDialog } from '@/components/AmountDialog';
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
        <Pressable style={styles.button} accessibilityRole="button" onPress={() => edit(0)}>
          <Text style={styles.buttonText}>Add amount</Text>
        </Pressable>
        <View style={styles.list}>
          {amounts.map((ml) => (
            <EntryRow key={ml} title={`${ml} ml`} onEdit={() => edit(ml)} onDelete={() => setQuickWater(amounts.filter((amount) => amount !== ml))} />
          ))}
        </View>
      </ScrollView>
      {editing !== undefined && <AmountDialog title="Quick amount" label="Amount in ml" initial={editing} error={error} onSave={save} onClose={() => edit()} />}
    </>
  );
}
