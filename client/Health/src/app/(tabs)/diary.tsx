import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { deleteFoodIntake, getFoodIntakes, MEALS, sumNutrition, updateFoodIntake, type FoodIntake, type Nutrition } from '@/api/diary';
import { AmountDialog } from '@/components/AmountDialog';
import { DayScreen } from '@/components/DayScreen';
import { EntryRow } from '@/components/EntryRow';
import { useStyles } from '@/styles';
import { useDay } from '@/useDay';

const NO_FOOD: FoodIntake[] = [];

const formatCalories = ({ calories }: Nutrition) => `${Math.round(calories).toLocaleString()} kcal`;
const formatMacros = ({ proteinGrams, carbohydratesGrams, fatGrams }: Nutrition) =>
  `Protein ${Math.round(proteinGrams)} g · Carbs ${Math.round(carbohydratesGrams)} g · Fat ${Math.round(fatGrams)} g`;

export default function Diary() {
  const { colors, styles } = useStyles();
  const { daysAgo, goTo, data: entries, error, setError, run, refresh } = useDay(getFoodIntakes, NO_FOOD);
  const [editing, setEditing] = useState<FoodIntake>();
  const [hiddenMeals, setHiddenMeals] = useState<number[]>([]);

  const total = sumNutrition(entries);
  const macros = [
    { label: 'Protein', grams: total.proteinGrams },
    { label: 'Carbs', grams: total.carbohydratesGrams },
    { label: 'Fat', grams: total.fatGrams },
  ];
  const meals = MEALS.map((title, meal) => ({ title, meal, foods: entries.filter((entry) => entry.mealType === meal), hidden: hiddenMeals.includes(meal) }));

  const toggle = (meal: number) =>
    setHiddenMeals(hiddenMeals.includes(meal) ? hiddenMeals.filter((hidden) => hidden !== meal) : [...hiddenMeals, meal]);

  const edit = (entry?: FoodIntake) => {
    setEditing(entry);
    setError('');
  };

  return (
    <DayScreen title="Food Diary" icon={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }} value={formatCalories(total)} daysAgo={daysAgo} goTo={goTo} refresh={refresh}>
      <View style={[styles.card, styles.row]}>
        {macros.map(({ label, grams }) => (
          <View key={label} style={styles.heroContent}>
            <Text style={styles.text}>{Math.round(grams)} g</Text>
            <Text style={styles.muted}>{label}</Text>
          </View>
        ))}
      </View>
      {!!error && !editing && <Text style={styles.error}>{error}</Text>}
      {meals.map(({ title, meal, foods, hidden }) => (
        <View key={title} style={styles.list}>
          <View style={[styles.row, { paddingVertical: 8 }]}>
            {foods.length > 0 ? (
              <Pressable style={[styles.row, { flex: 1 }]} accessibilityRole="button" accessibilityState={{ expanded: !hidden }} onPress={() => toggle(meal)}>
                <SymbolView
                  name={hidden ? { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' } : { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
                  tintColor={colors.placeholder}
                />
                <View style={{ flex: 1 }}>
                  <View style={styles.row}>
                    <Text style={styles.heading}>{title}</Text>
                    <Text style={styles.heading}>{formatCalories(sumNutrition(foods))}</Text>
                  </View>
                  <Text style={styles.muted}>{formatMacros(sumNutrition(foods))}</Text>
                </View>
              </Pressable>
            ) : (
              <Text style={styles.heading}>{title}</Text>
            )}
            {daysAgo === 0 && (
              <Pressable accessibilityRole="button" accessibilityLabel={`Add to ${title}`} hitSlop={12} onPress={() => router.push({ pathname: '/log-food', params: { meal } })}>
                <SymbolView name={{ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }} size={28} tintColor={colors.primary} />
              </Pressable>
            )}
          </View>
          {!hidden && foods.map((food) => (
            <EntryRow key={food.id} title={food.foodName} detail={`${food.quantityGrams} g · ${formatCalories(food)}\n${formatMacros(food)}`} onEdit={() => edit(food)} onDelete={() => run(deleteFoodIntake(food.id))} />
          ))}
        </View>
      ))}
      {editing && (
        <AmountDialog title={editing.foodName} label="Grams" initial={editing.quantityGrams} error={error} onSave={(grams) => run(updateFoodIntake(editing.id, grams, editing.mealType), () => edit())} onClose={() => edit()} />
      )}
    </DayScreen>
  );
}
