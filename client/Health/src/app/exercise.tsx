import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { createExercise, EQUIPMENT, MUSCLES } from '@/api/exercises';
import { Dropdown } from '@/components/Dropdown';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';

export default function ExerciseForm() {
  const { styles } = useStyles();
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState('');
  const [equipment, setEquipment] = useState('');
  const [error, setError] = useState('');

  const save = () =>
    createExercise({ name, muscle, equipment })
      .then(() => router.back())
      .catch((e: Error) => setError(e.message));

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled">
      <View style={styles.field}>
        <Text style={styles.muted}>Name</Text>
        <Input accessibilityLabel="Name" value={name} onChangeText={setName} />
      </View>
      <View style={styles.row}>
        <Dropdown label="Muscle" options={MUSCLES} value={muscle} onChange={setMuscle} />
        <Dropdown label="Equipment" options={EQUIPMENT} value={equipment} onChange={setEquipment} />
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={styles.button} accessibilityRole="button" onPress={save}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
    </ScrollView>
  );
}
