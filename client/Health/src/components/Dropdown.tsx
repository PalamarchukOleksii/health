import { Host, Picker } from '@expo/ui';

type Props = { label: string; options: string[]; value: string; onChange: (value: string) => void };

// The label is the first option and means nothing is chosen.
export function Dropdown({ label, options, value, onChange }: Props) {
  return (
    <Host matchContents={{ vertical: true }} style={{ flex: 1 }}>
      <Picker selectedValue={value} onValueChange={onChange} accessibilityLabel={label}>
        <Picker.Item label={label} value="" />
        {options.map((option) => (
          <Picker.Item key={option} label={option} value={option} />
        ))}
      </Picker>
    </Host>
  );
}
