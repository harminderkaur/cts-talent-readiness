import { router } from 'expo-router';
import React from 'react';
import { Button, Card, ErrorState, ScreenContainer, SectionHeader, Stack, Text } from '@cts/ui';
import { useAppSession } from '../AppSessionProvider';

export default function DemoPortalRoute() {
  const { state, cancelPortal, continueFromPortal } = useAppSession();
  if (!state.pendingAuth) {
    return (
      <ScreenContainer safeArea padding="lg">
        <ErrorState
          title="No sign-in to continue"
          message="Return to login and verify a fictional identity first."
        />
        <Button label="Return to login" onPress={() => router.replace('/login')} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer safeArea padding="lg">
      <Stack gap="lg">
        <SectionHeader
          title="Demo company portal"
          subtitle="A local simulation; no real SSO provider is connected."
        />
        {state.error ? <ErrorState title="Demo sign-in failed" message={state.error} /> : null}
        <Card>
          <Text>
            Identity matched for associate ID {state.pendingAuth.identity.associate_id}. Continue
            creates a one-hour fictional API session; it does not authenticate with a company.
          </Text>
        </Card>
        <Button
          label="Continue with this demo identity"
          onPress={() => {
            void continueFromPortal().then((success) => {
              if (success) router.replace('/onboarding');
            });
          }}
          loading={state.loading}
          disabled={state.loading}
          fullWidth
          minimumHeight={54}
        />
        <Button
          label="Cancel sign-in"
          variant="secondary"
          onPress={() => {
            cancelPortal();
            router.replace('/login');
          }}
          fullWidth
        />
      </Stack>
    </ScreenContainer>
  );
}
