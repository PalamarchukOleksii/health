import { createStore } from '@/store';

const store = createStore('quickWater', [200, 300, 500]);

export const useQuickWater = store.useValue;
export const setQuickWater = (amounts: number[]) => store.set([...new Set(amounts)].sort((a, b) => a - b));
