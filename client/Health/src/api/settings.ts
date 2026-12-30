import { request } from '@/api/client';
import type { Widget } from '@/glance';

export type Theme = 'system' | 'light' | 'dark';
// A copy saved on the phone by an older version has no theme.
export type Settings = { theme?: Theme; quickWaterMl: number[]; swipeActions: boolean; swipeLeftDeletes: boolean; widgets: Widget[] };

export const getSettings = () => request<Settings | undefined>('/settings');
export const saveSettings = (settings: Settings) => request('/settings', 'PUT', settings);
