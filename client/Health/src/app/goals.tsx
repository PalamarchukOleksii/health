import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { deleteGoals, getGoals, goalCalories, goalGrams, goalPercents, NUTRIENTS, setGoals, type NutrientGoals } from '@/api/goals';
import { Choice } from '@/components/Choice';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';

const NO_NUTRIENTS: NutrientGoals = { proteinGrams: null, carbohydratesGrams: null, fatGrams: null };

const toText = (goal: number | null) => String(goal ?? '');
const toGoal = (text: string) => (text.trim() ? Number(text) : null);

export default function GoalsForm() {
  const { colors, styles } = useStyles();
  const [water, setWater] = useState<number | null>(null);
  const [grams, setGrams] = useState(NO_NUTRIENTS);
  const [byPercent, setByPercent] = useState(false);
  const [calories, setCalories] = useState<number | null>(null);
  const [percents, setPercents] = useState(NO_NUTRIENTS);
  const [hasGoals, setHasGoals] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getGoals()
      .then((goals) => {
        if (!goals) return;
        const { waterMl, ...nutrients } = goals;
        setHasGoals(true);
        setWater(waterMl);
        setGrams(nutrients);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const switchTo = (percent: boolean) => {
    if (percent && !byPercent) {
      setCalories(goalCalories(grams) || null);
      setPercents(goalPercents(grams));
    }
    setByPercent(percent);
    setError('');
  };

  const changePercents = (newCalories: number | null, newPercents: NutrientGoals) => {
    setCalories(newCalories);
    setPercents(newPercents);
    setGrams(goalGrams(newCalories, newPercents));
  };

  const leave = (action: Promise<unknown>) => action.then(() => router.back()).catch((e: Error) => setError(e.message));

  const save = () => {
    const goals = { waterMl: water, ...grams };
    const values = Object.values(goals).filter((goal) => goal !== null);
    const used = Object.values(percents).filter((percent) => percent !== null);
    const percentTotal = used.reduce((sum, percent) => sum + percent, 0);

    if (byPercent && used.length > 0 && !calories) {
      setError('Enter total calories.');
    } else if (byPercent && (percentTotal > 100 || (used.length === NUTRIENTS.length && percentTotal !== 100))) {
      setError(`Percentages add up to ${percentTotal}, not 100.`);
    } else if (!values.every(Number.isInteger)) {
      setError('Enter whole numbers.');
    } else {
      leave(values.length > 0 ? setGoals(goals) : deleteGoals());
    }
  };

  const input = (key: string, label: string, unit: string, value: number | null, onChange: (value: number | null) => void) => (
    <View key={key} style={styles.field}>
      <Text style={styles.muted}>{label}</Text>
      <Input unit={unit} accessibilityLabel={label} value={toText(value)} onChangeText={(text) => onChange(toGoal(text.replace(/\D/g, '')))} keyboardType="number-pad" />
    </View>
  );

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={styles.muted}>Goals are optional. Leave a field empty for no goal.</Text>
      {input('water', 'Water per day', 'ml', water, setWater)}
      <Choice
        options={[
          { value: false, label: 'Grams' },
          { value: true, label: 'Percent' },
        ]}
        value={byPercent}
        onChange={switchTo}
      />
      {byPercent && input('calories', 'Total calories per day', 'kcal', calories, (value) => changePercents(value, percents))}
      {NUTRIENTS.map(({ key, label }) =>
        byPercent
          ? input(key, `${label}${grams[key] === null ? '' : ` = ${grams[key]} g`}`, '%', percents[key], (value) => changePercents(calories, { ...percents, [key]: value }))
          : input(key, `${label} per day`, 'g', grams[key], (value) => setGrams({ ...grams, [key]: value })),
      )}
      {!byPercent && <Text style={styles.text}>Total: {goalCalories(grams).toLocaleString()} kcal</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={styles.button} accessibilityRole="button" onPress={save}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
      {hasGoals && (
        <Pressable accessibilityRole="button" onPress={() => leave(deleteGoals())}>
          <Text style={[styles.link, { color: colors.error }]}>Remove all goals</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
