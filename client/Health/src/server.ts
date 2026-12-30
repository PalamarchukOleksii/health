import { createStore } from '@/store';

const store = createStore('server', '');

export const getServer = store.get;

export function setServer(address: string) {
  const url = address.trim().replace(/\/+$/, '');
  if (!url) throw new Error('Enter the address of your server.');
  store.set(/^https?:\/\//i.test(url) ? url : `https://${url}`);
}
