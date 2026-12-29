import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

let token = SecureStore.getItem('token');
const listeners = new Set<() => void>();

export const getToken = () => token;

// The token's middle part is base64url-encoded JSON that includes the email.
export function getEmail(): string {
    const payload = token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).email;
}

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