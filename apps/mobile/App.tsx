import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Divider, ScreenContainer, SectionHeader, Stack, Text, ThemeProvider } from '@cts/ui';

export default function App() {
  return (
    <ThemeProvider>
      <ScreenContainer scroll keyboardAvoiding safeArea>
        <Stack gap="lg">
          <SectionHeader title="UI foundation" subtitle="Theme, typography and layout primitives" />
          <Divider />
          <Text variant="heading">Scaled heading</Text>
          <Text>Body text remains readable under the caller's font scaling preferences.</Text>
          <Text tone="error" variant="error">
            Example validation feedback is visible as text, not by colour alone.
          </Text>
        </Stack>
        <StatusBar style="dark" />
      </ScreenContainer>
    </ThemeProvider>
  );
}
