import { request } from '@/api/client';
import { dayQuery } from '@/day';

export type WaterIntake = { id: string; amountMl: number; recordedAtUtc: string };

export const getWater = (date: string) => request<WaterIntake[]>(`/water?${dayQuery(date)}`);
export const getWaterTotal = (date: string) => request<number>(`/water/total?${dayQuery(date)}`);
export const trackWater = (amountMl: number) => request('/water', 'POST', { amountMl });
export const updateWater = (id: string, amountMl: number) => request(`/water/${id}`, 'PUT', { amountMl });
export const deleteWater = (id: string) => request(`/water/${id}`, 'DELETE');
