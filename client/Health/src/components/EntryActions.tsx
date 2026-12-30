import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useRef, type ReactNode } from 'react';
import { View, type ColorValue } from 'react-native';
import Swipeable, { SwipeDirection, type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/Pressable';
import { useSettings } from '@/settings';
import { useStyles } from '@/styles';

const EDIT_ICON: SymbolViewProps['name'] = { ios: 'pencil', android: 'edit', web: 'edit' };
const DELETE_ICON: SymbolViewProps['name'] = { ios: 'trash', android: 'delete', web: 'delete' };
const REMOVE_MS = 200;

type Props = { name: string; onEdit?: () => void; onDelete?: () => unknown; children: (buttons: ReactNode) => ReactNode };

// Lets an entry be edited and deleted with buttons or by swiping, whichever is chosen in settings.
export function EntryActions({ name, onEdit, onDelete, children }: Props) {
  const { colors, styles } = useStyles();
  const { swipeActions: swipe, swipeLeftDeletes } = useSettings();
  const row = useRef<SwipeableMethods>(null);
  const height = useSharedValue(0);
  const visible = useSharedValue(1);

  const folding = useAnimatedStyle(() => ({
    height: visible.get() === 1 ? 'auto' : height.get() * visible.get(),
    opacity: visible.get(),
    marginBottom: -8 * (1 - visible.get()), // the gap between entries
  }));

  const remove = onDelete && (() => {
    visible.set(withTiming(0, { duration: REMOVE_MS }));
    setTimeout(async () => {
      await onDelete();
      // Still here if it could not be deleted.
      visible.set(1);
      row.current?.close();
    }, REMOVE_MS);
  });

  const buttons = !swipe && (
    <>
      {onEdit && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${name}`} hitSlop={8} onPress={onEdit}>
          <SymbolView name={EDIT_ICON} tintColor={colors.placeholder} />
        </Pressable>
      )}
      {remove && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${name}`} hitSlop={8} onPress={remove}>
          <SymbolView name={DELETE_ICON} tintColor={colors.placeholder} />
        </Pressable>
      )}
    </>
  );

  const swipeEdit = onEdit && (() => {
    row.current?.close();
    onEdit();
  });
  const editAction = { run: swipeEdit, icon: EDIT_ICON, color: colors.primary, iconColor: colors.onPrimary };
  const deleteAction = { run: remove, icon: DELETE_ICON, color: colors.error, iconColor: colors.onError };
  const [onLeft, onRight] = swipeLeftDeletes ? [deleteAction, editAction] : [editAction, deleteAction];

  const background = ({ run, icon, color, iconColor }: { run?: () => void; icon: SymbolViewProps['name']; color: ColorValue; iconColor: ColorValue }) =>
    run &&
    (() => (
      <View style={[styles.swipeAction, { backgroundColor: color }]}>
        <SymbolView name={icon} tintColor={iconColor} />
      </View>
    ));

  return (
    <Animated.View style={[{ overflow: 'hidden' }, folding]}>
      <View onLayout={({ nativeEvent }) => height.set(nativeEvent.layout.height)}>
        {swipe ? (
          <Swipeable
            ref={row}
            overshootLeft={false}
            overshootRight={false}
            renderLeftActions={background(onRight)}
            renderRightActions={background(onLeft)}
            onSwipeableWillOpen={(direction) => (direction === SwipeDirection.LEFT ? onLeft : onRight).run?.()}>
            {children(buttons)}
          </Swipeable>
        ) : (
          children(buttons)
        )}
      </View>
    </Animated.View>
  );
}
