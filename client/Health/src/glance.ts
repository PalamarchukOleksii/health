import { createStore } from '@/store';

export type WidgetType = 'food' | 'water' | 'workout';
// One day is today, or the latest workout.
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
};

const create = (type: WidgetType, id: string, days: number): Widget => ({ id, type, days, shown: WIDGET_TYPES[type].initial });

const store = createStore<Widget[]>('widgets', [create('food', 'food', 1), create('water', 'water', 1), create('workout', 'workout', 1)]);

export const useWidgets = store.useValue;

// A second widget of a type starts with another period.
export const addWidget = (type: WidgetType) =>
  store.set([...store.get(), create(type, String(Date.now()), store.get().some((widget) => widget.type === type) ? 7 : 1)]);

export const changeWidget = (changed: Widget) => store.set(store.get().map((widget) => (widget.id === changed.id ? changed : widget)));

export const removeWidget = (id: string) => store.set(store.get().filter((widget) => widget.id !== id));

export const moveWidget = (from: number, to: number) => {
  const widgets = [...store.get()];
  widgets.splice(to, 0, ...widgets.splice(from, 1));
  store.set(widgets);
};
