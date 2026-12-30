import { createStore } from '@/store';

// How entries are edited and deleted. Swiping right does what swiping left does not.
const store = createStore<{ swipe: boolean; left: 'delete' | 'edit' }>('entryActions', { swipe: false, left: 'delete' });

export const useEntryActions = store.useValue;
export const setEntryActions = store.set;
