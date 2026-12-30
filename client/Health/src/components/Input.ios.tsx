import { Text, View } from 'react-native';

import { PlainInput, type InputProps } from '@/components/PlainInput';
import { useStyles } from '@/styles';

export function Input({ style, ...props }: InputProps) {
  const { styles } = useStyles();
  if (!props.label) return <PlainInput style={style} {...props} />;

  return (
    <View style={[styles.field, style]}>
      <Text style={styles.muted}>{props.label}</Text>
      <PlainInput {...props} />
    </View>
  );
}
