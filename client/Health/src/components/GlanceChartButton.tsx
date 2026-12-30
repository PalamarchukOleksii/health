import { Button } from '@/components/Button';
import type { ChartType } from '@/glance';
import { addChart, removeWidget, useSettings } from '@/settings';

type Props = { type: ChartType; days: number; exercise?: [id: string, name: string] };

export function GlanceChartButton({ type, days, exercise }: Props) {
  const { widgets } = useSettings();
  const widget = widgets.find((other) => other.type === type && other.shown[0] === exercise?.[0]);

  return widget ? (
    <Button variant="text" destructive label="Remove from At a Glance" onPress={() => removeWidget(widget.id)} />
  ) : (
    <Button variant="outlined" label="Add to At a Glance" onPress={() => addChart(type, days, exercise)} />
  );
}
