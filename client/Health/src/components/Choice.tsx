import { SegmentedControl } from '@expo/ui/community/segmented-control';

type Props<T> = { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void };

export function Choice<T extends string | number | boolean>({ options, value, onChange }: Props<T>) {
  return (
    <SegmentedControl
      values={options.map(({ label }) => label)}
      selectedIndex={options.findIndex((option) => option.value === value)}
      onChange={({ nativeEvent }) => onChange(options[nativeEvent.selectedSegmentIndex].value)}
    />
  );
}
