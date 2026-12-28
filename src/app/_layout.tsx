import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { configureAudio, preloadCues } from '@/lib/sound';
import { StoreProvider, useStore } from '@/lib/store';

function AudioSetup() {
  const { settings } = useStore();
  useEffect(() => {
    configureAudio(settings.mixWithMusic);
  }, [settings.mixWithMusic]);
  useEffect(() => {
    preloadCues();
  }, []);
  return null;
}

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <StoreProvider>
      <AudioSetup />
      <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="timer-run"
            options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }}
          />
          <Stack.Screen name="timer-edit" options={{ presentation: 'modal', title: 'Edit timer' }} />
          <Stack.Screen
            name="workout"
            options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }}
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </StoreProvider>
  );
}
