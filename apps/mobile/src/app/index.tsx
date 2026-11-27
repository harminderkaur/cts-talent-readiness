import { Redirect } from 'expo-router';
import React from 'react';
import { Button, ErrorState, LoadingState, ScreenContainer } from '@cts/ui';
import { rolesForIdentity } from '../access';
import { useAppSession } from '../AppSessionProvider';

export default function IndexRoute() {
  const { state, retryStartup } = useAppSession();

  if (state.loading) {
    return (
      <ScreenContainer safeArea padding="lg">
        <LoadingState label="Preparing your secure session" />
      </ScreenContainer>
    );
  }
  if (state.error && !state.config) {
    return (
      <ScreenContainer safeArea padding="lg">
        <ErrorState title="App setup is unavailable" message={state.error} />
        <Button label="Retry" onPress={retryStartup} fullWidth />
      </ScreenContainer>
    );
  }

  if (state.screen === 'portal') return <Redirect href="/portal" />;
  if (state.screen === 'onboarding') return <Redirect href="/onboarding" />;
  if (state.screen === 'profile') {
    const roles = state.identity ? rolesForIdentity(state.identity) : [];
    if (roles.includes('profile')) return <Redirect href="/profile" />;
    if (roles.includes('team')) return <Redirect href="/team" />;
    if (roles.includes('admin')) return <Redirect href="/admin" />;
    return <Redirect href="/no-access" />;
  }
  return <Redirect href="/login" />;
}
