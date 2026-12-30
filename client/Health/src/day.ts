export function daysBefore(daysAgo: number) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date;
}

export const daysSince = (date: Date) => Math.round((new Date().setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 86_400_000);

export const parseDate = (isoDate: string) => new Date(`${isoDate}T00:00`);

export function isoDate(daysAgo: number) {
  const date = daysBefore(daysAgo);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const recordedAt = (daysAgo: number) => (daysAgo === 0 ? undefined : daysBefore(daysAgo).toISOString());

export function dayLabel(daysAgo: number) {
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  return daysBefore(daysAgo).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
}

export function dayQuery(date: string, days = 1) {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  return `date=${date}&days=${days}&timeZone=${encodeURIComponent(timeZone)}`;
}
