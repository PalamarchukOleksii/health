import { ScrollView, Text, View } from 'react-native';

import { Choice } from '@/components/Choice';
import { EntryRow } from '@/components/EntryRow';
import { changeSettings, useSettings } from '@/settings';
import { useStyles } from '@/styles';

// The value is whether it deletes.
const ACTIONS = [
  { value: true, label: 'Delete' },
  { value: false, label: 'Edit' },
];

export default function EntryActionsSettings() {
  const { styles } = useStyles();
  const { swipeActions, swipeLeftDeletes } = useSettings();

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Choice
        options={[
          { value: false, label: 'Buttons' },
          { value: true, label: 'Swipe' },
        ]}
        value={swipeActions}
        onChange={(value) => changeSettings({ swipeActions: value })}
      />
      {swipeActions && (
        <>
          <View style={styles.field}>
            <Text style={styles.muted}>Swipe left</Text>
            <Choice options={ACTIONS} value={swipeLeftDeletes} onChange={(value) => changeSettings({ swipeLeftDeletes: value })} />
          </View>
          <View style={styles.field}>
            <Text style={styles.muted}>Swipe right</Text>
            <Choice options={ACTIONS} value={!swipeLeftDeletes} onChange={(value) => changeSettings({ swipeLeftDeletes: !value })} />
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
