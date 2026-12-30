import { Pressable, Text, View } from 'react-native';

import { useStyles } from '@/styles';

type Props<T> = { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void };

export function Choice<T extends string | number | boolean>({ options, value, onChange }: Props<T>) {
  const { colors, styles } = useStyles();

  return (
    <View style={styles.row}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.label}
            style={[styles.chip, selected && { backgroundColor: colors.primary }]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}>
            <Text style={[styles.chipText, selected && { color: colors.onPrimary }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
