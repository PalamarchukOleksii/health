import { ScrollView, Text, View } from 'react-native';

import { Choice } from '@/components/Choice';
import { EntryRow } from '@/components/EntryRow';
import { setEntryActions, useEntryActions } from '@/entryActions';
import { useStyles } from '@/styles';

const ACTIONS: { value: 'delete' | 'edit'; label: string }[] = [
  { value: 'delete', label: 'Delete' },
  { value: 'edit', label: 'Edit' },
];

export default function EntryActionsSettings() {
  const { styles } = useStyles();
  const { swipe, left } = useEntryActions();
  const right = left === 'delete' ? 'edit' : 'delete';

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Choice
        options={[
          { value: false, label: 'Buttons' },
          { value: true, label: 'Swipe' },
        ]}
        value={swipe}
        onChange={(value) => setEntryActions({ swipe: value, left })}
      />
      {swipe && (
        <>
          <View style={styles.field}>
            <Text style={styles.muted}>Swipe left</Text>
            <Choice options={ACTIONS} value={left} onChange={(value) => setEntryActions({ swipe, left: value })} />
          </View>
          <View style={styles.field}>
            <Text style={styles.muted}>Swipe right</Text>
            <Choice options={ACTIONS} value={right} onChange={(value) => setEntryActions({ swipe, left: value === 'delete' ? 'edit' : 'delete' })} />
          </View>
        </>
      )}
      <View style={styles.field}>
        <Text style={styles.muted}>Try it here</Text>
        <EntryRow title="Example entry" onEdit={() => {}} onDelete={() => {}} />
      </View>
    </ScrollView>
  );
}
