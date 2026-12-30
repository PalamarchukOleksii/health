import { request } from '@/api/client';
import { dayQuery, isoDate, parseDate, recordedAt } from '@/day';

export type WaterIntake = { id: string; amountMl: number; drink: string; hydrationPercent: number; recordedAtUtc: string };

// How much of each drink counts as water, in percent. In studies only milk hydrates clearly better than water.
export const DRINKS: Record<string, number> = {
  Water: 100,
  Tea: 100,
  Coffee: 90,
  Milk: 150,
  Juice: 100,
  'Soft drink': 100,
  'Sports drink': 100,
  'Energy drink': 100,
  Beer: 90,
  Wine: 80,
  Spirits: 50,
};

export const hydration = ({ amountMl, hydrationPercent }: WaterIntake) => (amountMl * hydrationPercent) / 100;

export const getWater = (date: string) => request<WaterIntake[]>(`/water?${dayQuery(date)}`);

// For more than one day it is the average of the days with water.
export async function getWaterTotal(date: string, days: number) {
  const { amountMl, daysLogged } = await request<{ amountMl: number; daysLogged: number }>(`/water/total?${dayQuery(date, days)}`);
  return { amountMl: amountMl / Math.max(daysLogged, 1), daysLogged };
}

export const getDailyWater = async (days: number) =>
  (await request<{ date: string; amountMl: number }[]>(`/water/daily?${dayQuery(isoDate(0), days)}`)).map(({ date, amountMl }) => ({ date: parseDate(date), value: amountMl }));

export const trackWater = (drink: string, amountMl: number, daysAgo: number) =>
  request('/water', 'POST', { drink, hydrationPercent: DRINKS[drink], amountMl, recordedAtUtc: recordedAt(daysAgo) });
export const updateWater = ({ id, drink, hydrationPercent }: WaterIntake, amountMl: number) => request(`/water/${id}`, 'PUT', { drink, hydrationPercent, amountMl });
export const deleteWater = (id: string) => request(`/water/${id}`, 'DELETE');
