import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useRef, useState, type ReactNode } from 'react';
import { View, type ColorValue } from 'react-native';
import Swipeable, { SwipeDirection, type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Fold, FOLD_MS } from '@/components/Fold';
import { Pressable } from '@/components/Pressable';
import { useSettings } from '@/settings';
import { useStyles } from '@/styles';

const EDIT_ICON: SymbolViewProps['name'] = { ios: 'pencil', android: 'edit', web: 'edit' };
const DONE_ICON: SymbolViewProps['name'] = { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' };
const NOT_DONE_ICON: SymbolViewProps['name'] = { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' };
const DELETE_ICON: SymbolViewProps['name'] = { ios: 'trash', android: 'delete', web: 'delete' };

type Props = { name: string; gap?: number; onEdit?: () => void; isDone?: boolean; onToggleDone?: () => void; onDelete?: () => unknown; children: (buttons: ReactNode) => ReactNode };

export function EntryActions({ name, gap, onEdit, isDone, onToggleDone, onDelete, children }: Props) {
  const { colors, styles } = useStyles();
  const { swipeActions: swipe, swipeLeftDeletes } = useSettings();
  const row = useRef<SwipeableMethods>(null);
  const [removing, setRemoving] = useState(false);

  const remove = onDelete && (() => {
    setRemoving(true);
    setTimeout(async () => {
      await onDelete();
      // Shown again if it could not be deleted. A deleted one needs a moment to leave the list.
      setTimeout(() => {
        setRemoving(false);
        row.current?.close();
      }, FOLD_MS);
    }, FOLD_MS);
  });

  const buttons = !swipe && (
    <>
      {onEdit && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${name}`} hitSlop={8} onPress={onEdit}>
          <SymbolView name={EDIT_ICON} tintColor={colors.placeholder} />
        </Pressable>
      )}
      {onToggleDone && (
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: isDone }} accessibilityLabel={`${name} done`} hitSlop={8} onPress={onToggleDone}>
          <SymbolView name={isDone ? DONE_ICON : NOT_DONE_ICON} tintColor={isDone ? colors.primary : colors.placeholder} />
        </Pressable>
      )}
      {remove && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${name}`} hitSlop={8} onPress={remove}>
          <SymbolView name={DELETE_ICON} tintColor={colors.placeholder} />
        </Pressable>
      )}
    </>
  );

  const edit = onToggleDone ?? onEdit;
  const swipeEdit = edit && (() => {
    row.current?.close();
    edit();
  });
  const editIcon = !onToggleDone ? EDIT_ICON : isDone ? NOT_DONE_ICON : DONE_ICON;
  const editAction = { run: swipeEdit, icon: editIcon, color: colors.primary, iconColor: colors.onPrimary };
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
    <Fold open={!removing} gap={gap}>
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
    </Fold>
  );
}
