import { isRunningInExpoGo } from 'expo';

import { createStore } from '@/store';

const store = createStore('server', '');

export const getServer = store.get;

export function setServer(address: string) {
  const url = address.trim().replace(/\/+$/, '');
  if (!url) throw new Error('Enter the address of your server.');
  if (/^http:/i.test(url) && !isRunningInExpoGo()) throw new Error('The address must start with https://.');
  store.set(/^https?:\/\//i.test(url) ? url : `https://${url}`);
}
