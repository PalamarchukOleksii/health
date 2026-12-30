import { Alert } from 'react-native';

import { getSettings, saveSettings, type Settings } from '@/api/settings';
import { createWidget, type ChartType, type Widget, type WidgetType } from '@/glance';
import { getUsername } from '@/session';
import { createStore } from '@/store';

const DEFAULTS: Settings = {
  quickWaterMl: [200, 300, 500],
  swipeActions: false,
  swipeLeftDeletes: true,
  widgets: [createWidget('food', 'food', 1), createWidget('water', 'water', 1), createWidget('workout', 'workout', 1), createWidget('weight', 'weight', 1)],
};

const store = createStore('settings', DEFAULTS);
let saved = store.get();
let changes = 0;
let queue = Promise.resolve();

export const useSettings = store.useValue;

export function loadSettings() {
  const username = getUsername();
  const before = changes;
  queue = queue
    .then(getSettings)
    .then((settings = DEFAULTS) => {
      if (getUsername() !== username) return;
      saved = settings;
      if (changes === before) store.set(settings);
    })
    .catch(() => {});
}

export function changeSettings(change: Partial<Settings>) {
  const username = getUsername();
  store.set({ ...store.get(), ...change });
  changes++;
  queue = queue.then(async () => {
    if (getUsername() !== username) return;
    const settings = store.get();
    try {
      await saveSettings(settings);
      saved = settings;
    } catch (e) {
      if (getUsername() !== username) return;
      store.set(saved);
      Alert.alert('Settings not saved', (e as Error).message);
    }
  });
}

export function resetSettings() {
  saved = DEFAULTS;
  store.set(DEFAULTS);
}

export const setQuickWater = (amounts: number[]) => changeSettings({ quickWaterMl: [...new Set(amounts)].sort((a, b) => a - b) });

export function addWidget(type: WidgetType) {
  const { widgets } = store.get();
  changeSettings({ widgets: [...widgets, createWidget(type, String(Date.now()), widgets.some((widget) => widget.type === type) ? 7 : 1)] });
}

export const addChart = (type: ChartType, days = 30, shown: string[] = []) =>
  changeSettings({ widgets: [...store.get().widgets, { id: String(Date.now()), type, days, shown }] });

export const changeWidget = (changed: Widget) => changeSettings({ widgets: store.get().widgets.map((widget) => (widget.id === changed.id ? changed : widget)) });

export const removeWidget = (id: string) => changeSettings({ widgets: store.get().widgets.filter((widget) => widget.id !== id) });

export function moveWidget(from: number, to: number) {
  const widgets = [...store.get().widgets];
  widgets.splice(to, 0, ...widgets.splice(from, 1));
  changeSettings({ widgets });
}
