export type WidgetType = 'food' | 'water' | 'workout' | 'weight';
export type FoodChartType = 'caloriesChart' | 'proteinChart' | 'carbsChart' | 'fatChart';
export type ChartType = FoodChartType | 'waterChart' | 'weightChart' | 'muscleChart' | 'exerciseChart';
// An exercise chart has the id and the name of the exercise in shown.
export type Widget = { id: string; type: WidgetType | ChartType; days: number; shown: string[] };

type Item = { key: string; label: string };

const left = (days: number) => (days === 1 ? 'Left to goal' : 'Difference to goal');

export const WIDGET_TYPES: Record<WidgetType, { title: string; oneDay: string; initial: string[]; data: (days: number) => Item[] }> = {
  food: {
    title: 'Food',
    oneDay: 'Today',
    initial: ['calories', 'proteinGrams', 'carbohydratesGrams', 'fatGrams'],
    data: (days) => [
      { key: 'calories', label: 'Calories' },
      { key: 'left', label: left(days) },
      { key: 'proteinGrams', label: 'Protein' },
      { key: 'carbohydratesGrams', label: 'Carbs' },
      { key: 'fatGrams', label: 'Fat' },
    ],
  },
  water: {
    title: 'Water',
    oneDay: 'Today',
    initial: ['amount'],
    data: (days) => [
      { key: 'amount', label: 'Amount' },
      { key: 'left', label: left(days) },
    ],
  },
  workout: {
    title: 'Workouts',
    oneDay: 'Latest',
    initial: ['date', 'time', 'workouts', 'duration'],
    data: (days) => [
      ...(days === 1
        ? [
            { key: 'date', label: 'Date' },
            { key: 'time', label: 'Start and end time' },
          ]
        : [{ key: 'workouts', label: 'Number of workouts' }]),
      { key: 'duration', label: 'Duration' },
      { key: 'sets', label: 'Sets' },
      { key: 'reps', label: 'Reps' },
      { key: 'weightKg', label: 'Total kg' },
    ],
  },
  weight: {
    title: 'Body weight',
    oneDay: 'Latest',
    initial: ['weight', 'change'],
    data: (days) => [
      { key: 'weight', label: days === 1 ? 'Weight' : 'Average weight' },
      { key: 'change', label: days === 1 ? 'Change since the one before' : 'Change in the period' },
      { key: 'left', label: 'Difference to goal' },
      ...(days === 1 ? [{ key: 'date', label: 'Date' }] : []),
    ],
  },
};

export const CHART_TYPES: Record<ChartType, { title: string; periods: number[] }> = {
  caloriesChart: { title: 'Calories chart', periods: [7, 30, 90] },
  proteinChart: { title: 'Protein chart', periods: [7, 30, 90] },
  carbsChart: { title: 'Carbs chart', periods: [7, 30, 90] },
  fatChart: { title: 'Fat chart', periods: [7, 30, 90] },
  waterChart: { title: 'Water chart', periods: [7, 30, 90] },
  weightChart: { title: 'Weight chart', periods: [30, 90, 365] },
  muscleChart: { title: 'Muscle distribution', periods: [7, 30, 90] },
  exerciseChart: { title: 'Exercise chart', periods: [30, 90, 365] },
};

export const isChart = (type: Widget['type']): type is ChartType => type in CHART_TYPES;

export const createWidget = (type: WidgetType, id: string, days: number): Widget => ({ id, type, days, shown: WIDGET_TYPES[type].initial });
