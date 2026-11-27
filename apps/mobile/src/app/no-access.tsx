import { router } from 'expo-router';
import React from 'react';
import { Button, ScreenContainer, SectionHeader, Stack, Text } from '@cts/ui';
import { useAppSession } from '../AppSessionProvider';

export default function NoAccessRoute() {
  const { state, logout } = useAppSession();

  return (
    <ScreenContainer safeArea padding="lg">
      <Stack gap="lg">
        <SectionHeader title="No workspace access" />
        <Text>
          This fictional identity has no application roles. Job title and staffing status do not
          grant access.
        </Text>
        <Button
          label="Sign out"
          onPress={() => {
            void logout().then((success) => {
              if (success) router.replace('/login');
            });
          }}
          fullWidth
        />
        {state.error ? <Text tone="error">{state.error}</Text> : null}
      </Stack>
    </ScreenContainer>
  );
}
