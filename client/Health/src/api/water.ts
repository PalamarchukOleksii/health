import { request } from '@/api/client';

export type WaterIntake = { id: string; amountMl: number; recordedAtUtc: string };

export function getWater(date: string) {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  return request<WaterIntake[]>(`/water?date=${date}&timeZone=${encodeURIComponent(timeZone)}`);
}

export const trackWater = (amountMl: number) => request('/water', 'POST', { amountMl });
export const updateWater = (id: string, amountMl: number) => request(`/water/${id}`, 'PUT', { amountMl });
export const deleteWater = (id: string) => request(`/water/${id}`, 'DELETE');
