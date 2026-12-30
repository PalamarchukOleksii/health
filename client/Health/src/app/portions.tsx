import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { getFoods, setPortions, type Portion } from '@/api/foods';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { EntryRow } from '@/components/EntryRow';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function Portions() {
  const { styles } = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: food, error, setError, run } = useLoad(useCallback(() => getFoods().then((foods) => foods.find((food) => food.id === id)), [id]));
  const [form, setForm] = useState<{ old?: Portion; name: string; grams: string }>();

  const portions = food?.portions ?? [];

  const edit = (portion?: Portion) => {
    setForm({ old: portion, name: portion?.name ?? '', grams: portion ? String(portion.grams) : '' });
    setError('');
  };

  const close = () => {
    setForm(undefined);
    setError('');
  };

  return (
    <>
      <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
        <Text style={styles.heading}>{food?.name}</Text>
        <Button label="Add portion" disabled={!food} onPress={() => edit()} />
        {!!error && !form && <Text style={styles.error}>{error}</Text>}
        <View style={styles.group}>
          {portions.map((portion) => (
            <EntryRow
              key={portion.name}
              title={portion.name}
              detail={`${portion.grams} g`}
              onEdit={() => edit(portion)}
              onDelete={() => run(setPortions(id, portions.filter((other) => other !== portion)))}
            />
          ))}
        </View>
      </ScrollView>
      {form && (
        <Dialog
          title="Portion"
          error={error}
          onSave={() => run(setPortions(id, [...portions.filter((portion) => portion.name !== form.old?.name), { name: form.name, grams: Number(form.grams) }]), close)}
          onClose={close}>
          <Input label="Name" placeholder="Slice" value={form.name} onChangeText={(name) => setForm({ ...form, name })} autoFocus />
          <Input label="Weight" unit="g" value={form.grams} onChangeText={(grams) => setForm({ ...form, grams })} keyboardType="number-pad" />
        </Dialog>
      )}
    </>
  );
}
