import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useRef, useState } from 'react';
import { FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { deleteWater, getWater, trackWater, updateWater, type WaterIntake } from '@/api/water';
import { TabScreen } from '@/components/TabScreen';
import { dayLabel, isoDate } from '@/day';
import { useStyles } from '@/styles';

const QUICK_AMOUNTS = [200, 300, 500];

const formatTime = (utc: string) => new Date(utc).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Hydration() {
  const { colors, styles } = useStyles();
  const [daysAgo, setDaysAgo] = useState(0);
  const shownDay = useRef(0);
  const [entries, setEntries] = useState<WaterIntake[]>([]);
  const [amount, setAmount] = useState('');
  const [editing, setEditing] = useState<WaterIntake>();
  const [editAmount, setEditAmount] = useState('');
  const [error, setError] = useState('');

  const total = entries.reduce((sum, entry) => sum + entry.amountMl, 0);

  const load = useCallback(
    (day: number) =>
      getWater(isoDate(day))
        .then((water) => {
          if (day !== shownDay.current) return; // the user has moved to another day
          setEntries(water);
          setError('');
        })
        .catch((e: Error) => setError(e.message)),
    [],
  );

  useFocusEffect(
    useCallback(() => {
      load(daysAgo);
    }, [load, daysAgo]),
  );

  const goTo = (day: number) => {
    shownDay.current = day;
    setDaysAgo(day);
    setEntries([]);
    setError('');
  };

  const swipe = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-20, 20],
    failOffsetY: [-15, 15], // leave vertical movement to the list
    onDeactivate: ({ canceled, translationX }) => {
      if (canceled) return;
      if (translationX > 60) goTo(daysAgo + 1);
      if (translationX < -60 && daysAgo > 0) goTo(daysAgo - 1);
    },
  });

  const edit = (entry: WaterIntake) => {
    setEditing(entry);
    setEditAmount(String(entry.amountMl));
    setError('');
  };

  const closeEdit = () => {
    setEditing(undefined);
    setError('');
  };

  const run = (action: Promise<unknown>, done?: () => void) =>
    action
      .then(() => {
        done?.();
        return load(daysAgo);
      })
      .catch((e: Error) => setError(e.message));

  return (
    <TabScreen title="Hydration">
      <GestureDetector gesture={swipe}>
        <View style={{ flex: 1, gap: 16 }}>
          <View style={styles.hero}>
            <Pressable accessibilityRole="button" accessibilityLabel="Previous day" hitSlop={16} onPress={() => goTo(daysAgo + 1)}>
              <SymbolView name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} size={32} tintColor={colors.onHighlight} />
            </Pressable>
            <View style={styles.heroContent}>
              <SymbolView name={{ ios: 'drop.fill', android: 'water_drop', web: 'water_drop' }} size={32} tintColor={colors.onHighlight} />
              <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit>
                {total.toLocaleString()} ml
              </Text>
              <Text style={styles.heroText}>{dayLabel(daysAgo)}</Text>
            </View>
            <Pressable style={{ opacity: daysAgo === 0 ? 0.3 : 1 }} accessibilityRole="button" accessibilityLabel="Next day" hitSlop={16} disabled={daysAgo === 0} onPress={() => goTo(daysAgo - 1)}>
              <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={32} tintColor={colors.onHighlight} />
            </Pressable>
          </View>
          {daysAgo === 0 && (
            <>
              <View style={styles.row}>
                {QUICK_AMOUNTS.map((ml) => (
                  <Pressable key={ml} style={styles.chip} accessibilityRole="button" onPress={() => run(trackWater(ml))}>
                    <Text style={styles.chipText}>+{ml} ml</Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.row}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholderTextColor={colors.placeholder} placeholder="Amount in ml" value={amount} onChangeText={setAmount} keyboardType="number-pad" />
                <Pressable style={styles.button} accessibilityRole="button" onPress={() => run(trackWater(Number(amount)), () => setAmount(''))}>
                  <Text style={styles.buttonText}>Add</Text>
                </Pressable>
              </View>
            </>
          )}
          {!!error && !editing && <Text style={styles.error}>{error}</Text>}
          <FlatList
            data={entries}
            keyExtractor={(entry) => entry.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 8 }}
            renderItem={({ item }) => (
              <View style={[styles.card, styles.row]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.text}>{item.amountMl.toLocaleString()} ml</Text>
                  <Text style={styles.muted}>{formatTime(item.recordedAtUtc)}</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Edit" hitSlop={12} onPress={() => edit(item)}>
                  <SymbolView name={{ ios: 'pencil', android: 'edit', web: 'edit' }} tintColor={colors.placeholder} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Delete" hitSlop={12} onPress={() => run(deleteWater(item.id))}>
                  <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} tintColor={colors.placeholder} />
                </Pressable>
              </View>
            )}
          />
        </View>
      </GestureDetector>
      {editing && (
        <Modal transparent animationType="fade" onRequestClose={closeEdit}>
          <View style={styles.overlay}>
            <View style={styles.dialog}>
              <Text style={styles.title}>Edit water</Text>
              <TextInput style={styles.input} accessibilityLabel="Amount in ml" value={editAmount} onChangeText={setEditAmount} keyboardType="number-pad" autoFocus />
              {!!error && <Text style={styles.error}>{error}</Text>}
              <View style={styles.row}>
                <Pressable style={styles.chip} accessibilityRole="button" onPress={closeEdit}>
                  <Text style={styles.chipText}>Cancel</Text>
                </Pressable>
                <Pressable style={[styles.button, { flex: 1 }]} accessibilityRole="button" onPress={() => run(updateWater(editing.id, Number(editAmount)), closeEdit)}>
                  <Text style={styles.buttonText}>Save</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </TabScreen>
  );
}
