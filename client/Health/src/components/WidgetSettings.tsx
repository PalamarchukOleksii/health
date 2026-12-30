import { Host, Switch } from '@expo/ui';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Choice } from '@/components/Choice';
import { EntryActions } from '@/components/EntryActions';
import { WIDGET_TYPES, type Widget, type WidgetType } from '@/glance';
import { changeWidget, removeWidget } from '@/settings';
import { useStyles } from '@/styles';

const DAILY_AVERAGE = 'Daily average of the days you logged. Today only counts if no other day is logged.';
const PERIOD_TEXTS: Record<WidgetType, string> = {
  food: DAILY_AVERAGE,
  water: DAILY_AVERAGE,
  workout: 'Total of the period.',
  weight: 'Average of the weights you logged.',
};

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
          {days > 1 && <Text style={styles.muted}>{PERIOD_TEXTS[type]}</Text>}
          {data(days).map(({ key, label }) => (
            <Host key={key} matchContents={{ vertical: true }}>
              <Switch label={label} value={shown.includes(key)} onValueChange={() => toggle(key)} />
            </Host>
          ))}
        </View>
      )}
    </EntryActions>
  );
}
