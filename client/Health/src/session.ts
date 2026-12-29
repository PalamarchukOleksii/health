import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

let token = SecureStore.getItem('token');
const listeners = new Set<() => void>();

export const getToken = () => token;

export function setToken(value: string | null) {
    token = value;
    if (value) SecureStore.setItem('token', value);
    else SecureStore.deleteItemAsync('token');
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export const useToken = () => useSyncExternalStore(subscribe, getToken);