import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Checkbox } from '@/components/Checkbox';
import { Choice } from '@/components/Choice';
import { EntryActions } from '@/components/EntryActions';
import { changeWidget, removeWidget, WIDGET_TYPES, type Widget } from '@/glance';
import { useStyles } from '@/styles';

type Props = { widget: Widget; actions: ReactNode };

export function WidgetSettings({ widget, actions }: Props) {
  const { styles } = useStyles();
  const { type, days, shown } = widget;
  const { title, oneDay, data } = WIDGET_TYPES[type];

  const toggle = (key: string) => changeWidget({ ...widget, shown: shown.includes(key) ? shown.filter((other) => other !== key) : [...shown, key] });

  return (
    <EntryActions name={title} onDelete={() => removeWidget(widget.id)}>
      {(buttons) => (
        <View style={[styles.card, { gap: 16 }]}>
          <View style={styles.row}>
            <Text style={[styles.heading, { flex: 1 }]}>{title}</Text>
            {actions}
            {buttons}
          </View>
          <Choice
            options={[
              { value: 1, label: oneDay },
              { value: 7, label: '7 days' },
              { value: 30, label: '30 days' },
            ]}
            value={days}
            onChange={(value) => changeWidget({ ...widget, days: value })}
          />
          {days > 1 && <Text style={styles.muted}>{type === 'workout' ? 'Total of the period.' : 'Daily average of the days you logged. Today only counts if no other day is logged.'}</Text>}
          {data(days).map(({ key, label }) => (
            <Checkbox key={key} style={styles.row} label={label} checked={shown.includes(key)} onChange={() => toggle(key)} />
          ))}
        </View>
      )}
    </EntryActions>
  );
}
