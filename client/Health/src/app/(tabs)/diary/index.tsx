import { MenuView } from '@expo/ui/community/menu';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { copyFood, deleteFoodIntake, formatCalories, formatMacros, getFoodIntakes, MEALS, nutritionFor, sumNutrition, updateFoodIntake, type FoodIntake } from '@/api/diary';
import { setFavorite } from '@/api/foods';
import { getCalorieGoal, getGoals, goalsOn } from '@/api/goals';
import { AmountDialog } from '@/components/AmountDialog';
import { Button } from '@/components/Button';
import { CopyDialog } from '@/components/CopyDialog';
import { DayScreen } from '@/components/DayScreen';
import { EntryRow } from '@/components/EntryRow';
import { Nutrients } from '@/components/Nutrients';
import { Pressable } from '@/components/Pressable';
import { daysSince, isoDate } from '@/day';
import { useStyles } from '@/styles';
import { useDay } from '@/useDay';
import { useLoad } from '@/useLoad';

const NO_FOOD: FoodIntake[] = [];

export default function Diary() {
  const { colors, styles } = useStyles();
  const { daysAgo, goTo, data: entries, error, setError, run, refresh } = useDay(getFoodIntakes, NO_FOOD);
  const goals = goalsOn(useLoad(getGoals).data, daysAgo);
  const [editing, setEditing] = useState<FoodIntake>();
  const [copying, setCopying] = useState<{ title: string; meal?: number }>();
  const [hiddenMeals, setHiddenMeals] = useState<number[]>([]);

  const total = sumNutrition(entries);
  const meals = MEALS.map((title, meal) => ({ title, meal, foods: entries.filter((entry) => entry.mealType === meal), hidden: hiddenMeals.includes(meal) }));

  const toggle = (meal: number) =>
    setHiddenMeals(hiddenMeals.includes(meal) ? hiddenMeals.filter((hidden) => hidden !== meal) : [...hiddenMeals, meal]);

  const edit = (entry?: FoodIntake) => {
    setEditing(entry);
    setError('');
  };

  const toggleFavorite = ({ foodId, isFavorite }: FoodIntake) =>
    run(setFavorite(foodId!, !isFavorite), () => setEditing((entry) => entry && { ...entry, isFavorite: !isFavorite }));

  const saveAsRecipe = (meal: number, foods: FoodIntake[]) =>
    router.push({ pathname: '/recipe', params: { date: isoDate(daysAgo), meal, ...(foods.some((food) => !food.foodId) && { quick: 'true' }) } });

  const copy = (to: Date) => {
    const day = daysSince(to);
    setCopying(undefined);
    run(copyFood(isoDate(daysAgo), isoDate(day), copying?.meal), () => day !== daysAgo && goTo(day));
  };

  return (
    <DayScreen
      icon={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }}
      total={total.calories}
      goal={getCalorieGoal(goals)}
      unit="kcal"
      summary={<Nutrients total={total} goals={goals} />}
      daysAgo={daysAgo}
      goTo={goTo}
      refresh={refresh}>
      {!!error && !editing && <Text style={styles.error}>{error}</Text>}
      {meals.map(({ title, meal, foods, hidden }) => (
        <View key={title} style={styles.group}>
          <View style={[styles.groupRow, styles.row, { gap: 12 }]}>
            {foods.length > 0 ? (
              <Pressable style={[styles.row, { flex: 1, gap: 12 }]} accessibilityRole="button" accessibilityState={{ expanded: !hidden }} onPress={() => toggle(meal)}>
                <SymbolView
                  name={hidden ? { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' } : { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
                  tintColor={colors.placeholder}
                />
                <View style={{ flex: 1 }}>
                  <View style={[styles.row, { flexWrap: 'wrap', rowGap: 0 }]}>
                    <Text style={styles.heading}>{title}</Text>
                    <Text style={styles.heading}>{formatCalories(sumNutrition(foods))}</Text>
                  </View>
                  <Text style={styles.muted}>{formatMacros(sumNutrition(foods))}</Text>
                </View>
              </Pressable>
            ) : (
              <Text style={styles.heading}>{title}</Text>
            )}
            {foods.length > 0 && (
              <MenuView
                actions={[{ id: 'copy', title: 'Copy to another day' }, ...(foods.some((food) => food.foodId) ? [{ id: 'recipe', title: 'Save as recipe' }] : [])]}
                onPressAction={({ nativeEvent }) => (nativeEvent.event === 'copy' ? setCopying({ title: `Copy ${title}`, meal }) : saveAsRecipe(meal, foods))}>
                <View accessible accessibilityRole="button" accessibilityLabel={`More for ${title}`} style={{ paddingVertical: 8 }}>
                  <SymbolView name={{ ios: 'ellipsis', android: 'more_vert', web: 'more_vert' }} tintColor={colors.placeholder} />
                </View>
              </MenuView>
            )}
            <Pressable accessibilityRole="button" accessibilityLabel={`Add to ${title}`} hitSlop={12} onPress={() => router.push({ pathname: '/log-food', params: { meal, daysAgo } })}>
              <SymbolView name={{ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }} size={28} tintColor={colors.primary} />
            </Pressable>
          </View>
          {!hidden && foods.map((food) => (
            <EntryRow
              key={food.id}
              title={food.foodName}
              detail={`${food.foodId ? `${food.quantityGrams} g · ` : ''}${formatCalories(food)}\n${formatMacros(food)}`}
              onEdit={() => (food.foodId ? edit(food) : router.push({ pathname: '/quick-food', params: { id: food.id } }))}
              onDelete={() => run(deleteFoodIntake(food.id))}
            />
          ))}
        </View>
      ))}
      {entries.length > 0 && <Button variant="text" label="Copy day" onPress={() => setCopying({ title: 'Copy day' })} />}
      {copying && <CopyDialog title={copying.title} daysAgo={daysAgo} onCopy={copy} onClose={() => setCopying(undefined)} />}
      {editing && (
        <AmountDialog
          title={editing.foodName}
          unit="g"
          initial={editing.quantityGrams}
          portions={editing.portions}
          details={(grams) => {
            const total = nutritionFor(editing, grams);
            return `${formatCalories(total)}\n${formatMacros(total)}`;
          }}
          action={<Button variant="text" label={editing.isFavorite ? 'Remove from favourites' : 'Add to favourites'} onPress={() => toggleFavorite(editing)} />}
          error={error}
          onSave={(grams) => run(updateFoodIntake(editing.id, grams, editing.mealType), () => edit())}
          onClose={() => edit()}
        />
      )}
    </DayScreen>
  );
}
