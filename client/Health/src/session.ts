import { createStore } from '@/store';

export type Session = { username: string; accessToken: string; refreshToken: string };

const store = createStore<Session | null>('session', null);

export const getSession = store.get;
export const setSession = store.set;

export const getUsername = () => store.get()?.username;
export const useUsername = () => store.useValue()?.username;
