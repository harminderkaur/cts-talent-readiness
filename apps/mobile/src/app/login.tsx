import { router } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Button, ErrorState, ScreenContainer, SectionHeader, Stack, Text } from '@cts/ui';
import { useAppSession } from '../AppSessionProvider';

export default function LoginRoute() {
  const { state, unlockSession } = useAppSession();

  return (
    <ScreenContainer safeArea padding="lg">
      <Stack gap="lg">
        <SectionHeader
          title={state.config?.labels.loginTitle ?? 'Welcome back'}
          subtitle="Sign in with a fictional demo identity. This app does not configure production SSO."
        />
        <Text>
          Company authentication is simulated locally. Never enter a real password or employee
          credentials in this demo.
        </Text>
        {state.error ? <ErrorState title="Sign-in problem" message={state.error} /> : null}
        {state.hasSavedSession && state.biometricAvailable && Platform.OS !== 'web' ? (
          <Button
            label="Unlock saved session"
            onPress={() => {
              void unlockSession().then((success) => {
                if (success) router.replace('/onboarding');
              });
            }}
            loading={state.loading}
            fullWidth
            minimumHeight={54}
          />
        ) : null}
        {state.hasSavedSession && !state.biometricAvailable ? (
          <Text>
            Biometric unlock is unavailable on this device. Continue with company sign-in.
          </Text>
        ) : null}
        <Button
          label="Continue with company account"
          onPress={() => router.push('/activate')}
          fullWidth
          minimumHeight={54}
        />
        <Button
          label="First visit? Activate your account"
          variant="secondary"
          onPress={() => router.push('/activate')}
          fullWidth
          minimumHeight={54}
        />
        <Button
          label="UI component gallery"
          variant="text"
          onPress={() => router.push('/gallery')}
          fullWidth
        />
      </Stack>
    </ScreenContainer>
  );
}
