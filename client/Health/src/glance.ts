export type WidgetType = 'food' | 'water' | 'workout' | 'weight';
export type Widget = { id: string; type: WidgetType; days: number; shown: string[] };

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
      ...(days === 1 ? [{ key: 'date', label: 'Date' }] : []),
    ],
  },
};

export const createWidget = (type: WidgetType, id: string, days: number): Widget => ({ id, type, days, shown: WIDGET_TYPES[type].initial });
