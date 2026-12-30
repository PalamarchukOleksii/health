import { createStore } from '@/store';

export type Session = { email: string; accessToken: string; refreshToken: string };

const store = createStore<Session | null>('session', null);

export const getSession = store.get;
export const setSession = store.set;

export const getEmail = () => store.get()?.email;
export const useEmail = () => store.useValue()?.email;
