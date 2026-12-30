import { Text } from '@expo/ui/jetpack-compose';
import { clickable, padding, semantics } from '@expo/ui/jetpack-compose/modifiers';

import { starLabel, type StarProps } from '@/components/Star';
import { useStyles } from '@/styles';

// The star of a native row on Android.
export function ListStar(props: StarProps) {
  const { colors } = useStyles();

  return (
    <Text
      color={props.isFavorite ? colors.primary : colors.placeholder}
      style={{ fontSize: 24 }}
      modifiers={[clickable(props.onPress), semantics({ contentDescription: starLabel(props) }), padding(12, 8, 12, 8)]}>
      {props.isFavorite ? '★' : '☆'}
    </Text>
  );
}
