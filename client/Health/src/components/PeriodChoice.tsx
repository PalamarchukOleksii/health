import { Choice } from '@/components/Choice';

type Props = { periods: number[]; value: number; onChange: (days: number) => void };

export function PeriodChoice({ periods, value, onChange }: Props) {
  return <Choice options={periods.map((days) => ({ value: days, label: days === 365 ? 'Year' : `${days} days` }))} value={value} onChange={onChange} />;
}
