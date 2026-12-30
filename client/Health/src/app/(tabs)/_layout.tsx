import { NativeTabs } from 'expo-router/native-tabs';

import { useStyles } from '@/styles';

// The tab in the middle is the one the app opens with.
export const unstable_settings = { anchor: '(glance)' };

export default function TabLayout() {
  const { colors } = useStyles();

  return (
    <NativeTabs tintColor={colors.primary}>
      <NativeTabs.Trigger name="diary">
        <NativeTabs.Trigger.Label>Diary</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="fork.knife" md="restaurant" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="hydration">
        <NativeTabs.Trigger.Label>Hydration</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="drop.fill" md="water_drop" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(glance)">
        <NativeTabs.Trigger.Label>At a Glance</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="square.grid.2x2.fill" md="dashboard" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="workouts">
        <NativeTabs.Trigger.Label>Workout</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="dumbbell.fill" md="fitness_center" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="weight">
        <NativeTabs.Trigger.Label>Weight</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="scalemass.fill" md="monitor_weight" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
