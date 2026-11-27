import { Stack } from 'expo-router';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '@cts/ui';
import { AppSessionProvider } from '../AppSessionProvider';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppSessionProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </AppSessionProvider>
    </ThemeProvider>
  );
}
