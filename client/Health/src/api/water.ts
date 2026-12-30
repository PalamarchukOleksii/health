import { request } from '@/api/client';
import { dayQuery, isoDate, parseDate, recordedAt } from '@/day';

export type WaterIntake = { id: string; amountMl: number; recordedAtUtc: string };

export const getWater = (date: string) => request<WaterIntake[]>(`/water?${dayQuery(date)}`);

// For more than one day it is the average of the days with water.
export async function getWaterTotal(date: string, days: number) {
  const { amountMl, daysLogged } = await request<{ amountMl: number; daysLogged: number }>(`/water/total?${dayQuery(date, days)}`);
  return { amountMl: amountMl / Math.max(daysLogged, 1), daysLogged };
}

export const getDailyWater = async (days: number) =>
  (await request<{ date: string; amountMl: number }[]>(`/water/daily?${dayQuery(isoDate(0), days)}`)).map(({ date, amountMl }) => ({ date: parseDate(date), value: amountMl }));

export const trackWater = (amountMl: number, daysAgo: number) => request('/water', 'POST', { amountMl, recordedAtUtc: recordedAt(daysAgo) });
export const updateWater = (id: string, amountMl: number) => request(`/water/${id}`, 'PUT', { amountMl });
export const deleteWater = (id: string) => request(`/water/${id}`, 'DELETE');
