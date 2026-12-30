import { Text } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { useStyles } from '@/styles';

export type StarProps = { name: string; isFavorite: boolean; onPress: () => void };

export const starLabel = ({ name, isFavorite }: StarProps) => (isFavorite ? `Remove ${name} from favourites` : `Add ${name} to favourites`);

export function Star(props: StarProps) {
  const { colors } = useStyles();

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={starLabel(props)} hitSlop={8} onPress={props.onPress}>
      <Text style={{ fontSize: 24, color: props.isFavorite ? colors.primary : colors.placeholder }}>{props.isFavorite ? '★' : '☆'}</Text>
    </Pressable>
  );
}
