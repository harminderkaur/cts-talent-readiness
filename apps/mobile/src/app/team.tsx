import { Redirect, router } from 'expo-router';
import React from 'react';
import { Button, Card, ScreenContainer, SectionHeader, Stack, Text } from '@cts/ui';
import { canAccessWorkspace } from '../access';
import { useAppSession } from '../AppSessionProvider';

export default function TeamRoute() {
  const { state } = useAppSession();
  if (!state.identity) return <Redirect href="/login" />;
  if (!canAccessWorkspace(state.identity, 'team')) {
    if (canAccessWorkspace(state.identity, 'profile')) return <Redirect href="/profile" />;
    if (canAccessWorkspace(state.identity, 'admin')) return <Redirect href="/admin" />;
    return <Redirect href="/no-access" />;
  }

  return (
    <ScreenContainer safeArea padding="lg">
      <Stack gap="lg">
        <SectionHeader title="My team" subtitle="Direct reports returned by the scoped demo API." />
        <SectionHeader
          title="Approval inbox"
          subtitle={`${state.approvals?.length ?? 0} pending request(s)`}
        />
        {state.approvals?.length ? (
          state.approvals.map((approval) => (
            <Card key={approval.approval_request_id}>
              <Text>
                {approval.request_type} request from {approval.associate_id}
              </Text>
              <Text>Submitted {approval.date_submitted}; review actions remain session-only.</Text>
            </Card>
          ))
        ) : (
          <Text>No pending requests.</Text>
        )}
        <SectionHeader title="Direct reports" />
        {state.team?.length ? (
          state.team.map((person) => (
            <Card key={person.associate_id}>
              <Text variant="heading">{person.associate_name}</Text>
              <Text>
                {person.associate_id} · {person.associate_role}
              </Text>
            </Card>
          ))
        ) : (
          <Text>No direct reports are available.</Text>
        )}
        {canAccessWorkspace(state.identity, 'profile') ? (
          <Button label="My profile" variant="text" onPress={() => router.replace('/profile')} />
        ) : null}
        {canAccessWorkspace(state.identity, 'admin') ? (
          <Button label="Admin workspace" variant="text" onPress={() => router.replace('/admin')} />
        ) : null}
      </Stack>
    </ScreenContainer>
  );
}
