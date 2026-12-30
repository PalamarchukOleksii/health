import { request } from '@/api/client';
import type { Widget } from '@/glance';

export type Settings = { quickWaterMl: number[]; swipeActions: boolean; swipeLeftDeletes: boolean; widgets: Widget[] };

// Undefined when the user has not changed any setting yet.
export const getSettings = () => request<Settings | undefined>('/settings');
export const saveSettings = (settings: Settings) => request('/settings', 'PUT', settings);
