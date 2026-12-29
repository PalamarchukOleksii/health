import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

// A value saved on the phone.
export function createStore<T>(key: string, initial: T) {
  const saved = SecureStore.getItem(key);
  let value: T = saved ? JSON.parse(saved) : initial;
  const listeners = new Set<() => void>();

  const get = () => value;

  const set = (next: T) => {
    value = next;
    SecureStore.setItem(key, JSON.stringify(value));
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  return { get, set, useValue: () => useSyncExternalStore(subscribe, get) };
}
