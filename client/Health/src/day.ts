function daysBefore(daysAgo: number) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date;
}

export function isoDate(daysAgo: number) {
  const date = daysBefore(daysAgo);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dayLabel(daysAgo: number) {
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  return daysBefore(daysAgo).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
}

export function dayQuery(date: string, days = 1) {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  return `date=${date}&days=${days}&timeZone=${encodeURIComponent(timeZone)}`;
}
