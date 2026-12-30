import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useLayoutEffect } from 'react';
import { Appearance, AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { checkSession } from '@/api/client';
import { useUsername } from '@/session';
import { loadSettings, resetSettings, useSettings } from '@/settings';
import { useStyles } from '@/styles';

export default function RootLayout() {
  const username = useUsername();
  const { header } = useStyles();
  const { theme = 'system' } = useSettings();

  useLayoutEffect(() => {
    Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);
  }, [theme]);

  useEffect(() => {
    checkSession();
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && checkSession());
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (username) loadSettings();
    else resetSettings();
  }, [username]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack screenOptions={header}>
        <Stack.Protected guard={!!username}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="goals" options={{ title: 'Goals' }} />
          <Stack.Screen name="foods" options={{ title: 'My foods and recipes' }} />
          <Stack.Screen name="my-exercises" options={{ title: 'My exercises' }} />
          <Stack.Screen name="quick-water" options={{ title: 'Quick water amounts' }} />
          <Stack.Screen name="customize-glance" options={{ title: 'Customize At a Glance' }} />
          <Stack.Screen name="theme" options={{ title: 'Theme' }} />
          <Stack.Screen name="entry-actions" options={{ title: 'Edit and delete' }} />
          <Stack.Screen name="export" options={{ title: 'Export my data' }} />
          <Stack.Screen name="food" options={{ title: 'Food' }} />
          <Stack.Screen name="recipe" options={{ title: 'Recipe' }} />
          <Stack.Screen name="portions" options={{ title: 'Portions' }} />
          <Stack.Screen name="log-food" options={{ title: 'Add food' }} />
          <Stack.Screen name="quick-food" options={{ title: 'Quick entry', presentation: 'formSheet', sheetAllowedDetents: [0.9], sheetGrabberVisible: true }} />
          <Stack.Screen name="workout" options={{ title: 'Workout' }} />
          <Stack.Screen name="progress" options={{ title: '' }} />
          <Stack.Screen name="exercise-progress" options={{ title: '' }} />
          <Stack.Screen name="routine" options={{ title: 'Routine' }} />
          <Stack.Screen name="exercises" options={{ title: 'Add exercise' }} />
          <Stack.Screen name="exercise" options={{ title: 'Create exercise' }} />
        </Stack.Protected>
        <Stack.Protected guard={!username}>
          <Stack.Screen name="login" options={{ title: '' }} />
          <Stack.Screen name="register" options={{ title: '' }} />
        </Stack.Protected>
      </Stack>
    </GestureHandlerRootView>
  );
}