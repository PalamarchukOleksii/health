import { request } from '@/api/client';
import { daysSince } from '@/day';

export type WeightInput = { weightKg: number; recordedAtUtc: string };
export type BodyWeight = WeightInput & { id: string };

export const getWeights = () => request<BodyWeight[]>('/body-weights');
export const trackWeight = (weight: WeightInput) => request('/body-weights', 'POST', weight);
export const updateWeight = (id: string, weight: WeightInput) => request(`/body-weights/${id}`, 'PUT', weight);
export const deleteWeight = (id: string) => request(`/body-weights/${id}`, 'DELETE');

export const weightDate = ({ recordedAtUtc }: WeightInput) =>
  new Date(recordedAtUtc).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

// One day is the latest weight compared with the one before, more days are their average and the change within them.
export function weightSummary(weights: BodyWeight[], days: number) {
  const period = days === 1 ? weights.slice(0, 2) : weights.filter(({ recordedAtUtc }) => daysSince(new Date(recordedAtUtc)) < days);
  if (period.length === 0) return undefined;

  const [latest] = period;
  return {
    latest,
    weightKg: days === 1 ? latest.weightKg : period.reduce((sum, { weightKg }) => sum + weightKg, 0) / period.length,
    changeKg: period.length > 1 ? latest.weightKg - period.at(-1)!.weightKg : undefined,
  };
}

export const weightPoints = (weights: BodyWeight[], days: number) =>
  weights
    .map(({ recordedAtUtc, weightKg }) => ({ date: new Date(recordedAtUtc), value: weightKg }))
    .filter(({ date }) => daysSince(date) < days)
    .reverse();

export function weightGoalText(weightKg: number, goalKg: number) {
  // Rounded first, so it matches the weight on the screen.
  const difference = Math.round(Math.round(weightKg * 10) - goalKg * 10) / 10;
  if (difference === 0) return `Goal of ${goalKg.toLocaleString()} kg reached`;
  return `${Math.abs(difference).toLocaleString()} kg ${difference > 0 ? 'above' : 'below'} goal of ${goalKg.toLocaleString()} kg`;
}

export function formatChange(changeKg: number) {
  const rounded = Math.round(changeKg * 10) / 10;
  if (rounded === 0) return 'No change';
  return `${rounded > 0 ? '+' : ''}${rounded.toLocaleString()} kg`;
}
