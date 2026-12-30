import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { deleteWeight, formatChange, getWeights, trackWeight, updateWeight, weightDate, weightSummary, type BodyWeight } from '@/api/weight';
import { Button } from '@/components/Button';
import { EntryRow } from '@/components/EntryRow';
import { Metric } from '@/components/Metric';
import { WeightDialog } from '@/components/WeightDialog';
import { useStyles } from '@/styles';
import { useLoad } from '@/useLoad';

export default function Weight() {
  const { styles } = useStyles();
  const { data: weights = [], error, setError, run, refresh } = useLoad(getWeights);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<BodyWeight>();

  const summary = weightSummary(weights, 30);
  const latest = weights.at(0);
  const isOpen = adding || !!editing;

  const close = () => {
    setAdding(false);
    setEditing(undefined);
    setError('');
  };

  return (
    <>
      <FlatList
        style={styles.page}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        contentInsetAdjustmentBehavior="automatic"
        data={weights}
        keyExtractor={({ id }) => id}
        {...refresh}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {latest && (
              <View style={styles.hero}>
                <Metric icon={{ ios: 'scalemass.fill', android: 'monitor_weight', web: 'monitor_weight' }} total={latest.weightKg} digits={1} unit="kg" size={200} />
                {summary?.changeKg !== undefined && <Text style={[styles.heroText, { textAlign: 'center' }]}>{formatChange(summary.changeKg)} in the last 30 days</Text>}
              </View>
            )}
            <Button label="Add weight" onPress={() => setAdding(true)} />
            <Button variant="outlined" label="Weight chart" onPress={() => router.push({ pathname: '/progress', params: { type: 'weightChart' } })} />
            {!!error && !isOpen && <Text style={styles.error}>{error}</Text>}
          </View>
        }
        renderItem={({ item }) => (
          <EntryRow title={`${item.weightKg.toLocaleString()} kg`} detail={weightDate(item)} onEdit={() => setEditing(item)} onDelete={() => run(deleteWeight(item.id))} />
        )}
      />
      {isOpen && (
        <WeightDialog
          title={editing ? 'Edit weight' : 'Add weight'}
          initial={editing}
          error={error}
          onSave={(weight) => run(editing ? updateWeight(editing.id, weight) : trackWeight(weight), close)}
          onClose={close}
        />
      )}
    </>
  );
}
