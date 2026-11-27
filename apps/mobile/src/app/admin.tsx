import { Redirect, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Button, ScreenContainer, SearchField, SectionHeader, Stack, Text } from '@cts/ui';
import { canAccessWorkspace } from '../access';
import { useAppSession } from '../AppSessionProvider';

export default function AdminRoute() {
  const { state } = useAppSession();
  const [query, setQuery] = useState('');
  const users = useMemo(
    () =>
      (state.adminUsers ?? []).filter((user) =>
        `${user.associate_name} ${user.associate_id}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query, state.adminUsers],
  );

  if (!state.identity) return <Redirect href="/login" />;
  if (!canAccessWorkspace(state.identity, 'admin')) {
    if (canAccessWorkspace(state.identity, 'profile')) return <Redirect href="/profile" />;
    if (canAccessWorkspace(state.identity, 'team')) return <Redirect href="/team" />;
    return <Redirect href="/no-access" />;
  }

  return (
    <ScreenContainer safeArea padding="lg">
      <Stack gap="lg">
        <SectionHeader title="Admin" subtitle="Fictional users returned by the admin-scoped API." />
        <SearchField label="Search users" value={query} onChangeText={setQuery} />
        {users.map((user) => (
          <Stack key={user.associate_id} gap="xs">
            <Text variant="heading">{user.associate_name}</Text>
            <Text>
              {user.associate_id} · {user.associate_email}
            </Text>
            <Text>Roles: {user.application_roles.join(', ') || 'none'}</Text>
          </Stack>
        ))}
        {users.length === 0 ? <Text>No users match this search.</Text> : null}
        <Text>Role changes are not persisted: the demo API is read-only.</Text>
        {canAccessWorkspace(state.identity, 'profile') ? (
          <Button label="My profile" variant="text" onPress={() => router.replace('/profile')} />
        ) : null}
        {canAccessWorkspace(state.identity, 'team') ? (
          <Button label="My team" variant="text" onPress={() => router.replace('/team')} />
        ) : null}
      </Stack>
    </ScreenContainer>
  );
}
