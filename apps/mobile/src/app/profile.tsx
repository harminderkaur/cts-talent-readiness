import { router, Redirect } from 'expo-router';
import React, { useState } from 'react';
import { Linking, View } from 'react-native';
import {
  AppHeader,
  Avatar,
  BottomTabs,
  Button,
  DataTable,
  ErrorState,
  IconButton,
  ReadOnlyField,
  ScreenContainer,
  SectionHeader,
  SideDrawer,
  Stack,
  StatusBadge,
  Text,
} from '@cts/ui';
import { canAccessWorkspace, rolesForIdentity } from '../access';
import { useAppSession } from '../AppSessionProvider';
import { getOnboardingDraft } from '../onboardingDraft';

export default function ProfileRoute() {
  const { state, logout, resumeOnboarding } = useAppSession();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [portalError, setPortalError] = useState('');

  if (!state.identity || !state.profile) return <Redirect href="/login" />;
  if (!canAccessWorkspace(state.identity, 'profile')) {
    if (canAccessWorkspace(state.identity, 'team')) return <Redirect href="/team" />;
    if (canAccessWorkspace(state.identity, 'admin')) return <Redirect href="/admin" />;
    return <Redirect href="/no-access" />;
  }

  const draft = getOnboardingDraft(state.identity.associate_id, state.profile.associate_name);
  const skills = [
    ...state.profile.skills.map((skill) => ({
      id: skill.skill_id,
      title: skill.title,
      description: skill.description,
      years: String(skill.years_of_experience),
      lastUsed: skill.last_used,
      status: skill.approval_status,
      evidence: skill.evidence?.name ?? 'No evidence file',
    })),
    ...draft.pendingSkills.map((skill) => ({
      id: skill.skillId,
      title: skill.title,
      description: skill.description,
      years: 'Not provided',
      lastUsed: 'Not provided',
      status: 'pending (session only)',
      evidence: 'No evidence file',
    })),
  ];

  const openCompanyPortal = async () => {
    const url = state.config?.links.companyPortal;
    if (!url) {
      setPortalError('Company portal link is unavailable.');
      return;
    }
    try {
      await Linking.openURL(url);
      setPortalError('');
    } catch (error) {
      setPortalError(error instanceof Error ? error.message : 'Could not open the company portal.');
    }
  };
  const tabs = rolesForIdentity(state.identity);
  const selectedTab = (tab: string) => {
    if (tab === 'team') router.push('/team');
    if (tab === 'admin') router.push('/admin');
    if (tab === 'profile') router.push('/profile');
  };

  return (
    <>
      <View onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
        <AppHeader
          title={state.config?.labels.applicationName ?? 'Talent Readiness'}
          subtitle="My profile"
          leading={
            <Avatar
              label={`Profile: ${state.profile.associate_name}`}
              initials={state.profile.associate_name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)}
              size={40}
            />
          }
          trailing={
            <IconButton
              glyph="⋯"
              label="Open account menu"
              onPress={() => setDrawerVisible(true)}
            />
          }
          safeArea
        />
      </View>
      <ScreenContainer scroll keyboardAvoiding safeArea={false} padding="lg">
        <Stack gap="lg">
          {state.error ? <ErrorState title="Account action failed" message={state.error} /> : null}
          {!state.onboardingComplete ? (
            <ErrorState
              title="Profile setup is paused"
              message="Your draft is held for this app session and can be resumed."
              retryLabel="Resume setup"
              onRetry={resumeOnboarding}
            />
          ) : null}
          <SectionHeader
            title={state.profile.associate_name}
            subtitle={state.profile.associate_email}
          />
          <Stack gap="sm">
            <ReadOnlyField label="Associate ID" value={state.profile.associate_id} />
            <ReadOnlyField label="Job title" value={state.profile.associate_role} />
            <ReadOnlyField label="Location" value={state.profile.location} />
            <ReadOnlyField
              label="Manager ID"
              value={state.profile.associate_manager ?? 'No manager assigned'}
            />
            <ReadOnlyField label="Staffing status" value={state.profile.associate_status.status} />
            <ReadOnlyField
              label="Application roles"
              value={state.identity.application_roles.join(', ')}
            />
            <ReadOnlyField label="Phone" value={draft.phone || 'Not provided'} />
            <ReadOnlyField label="Address" value={draft.address || 'Not provided'} />
            <ReadOnlyField
              label="CV"
              value={draft.cvName ?? (draft.noCv ? 'No CV selected' : 'Not provided')}
            />
          </Stack>
          <SectionHeader
            title="Skills"
            subtitle="Seeded API data plus clearly marked session-only requests"
          />
          <DataTable
            columns={[
              {
                key: 'title',
                header: 'Title',
                width: 150,
                render: (row) => <Text>{row.title}</Text>,
              },
              {
                key: 'description',
                header: 'Description',
                width: 240,
                render: (row) => <Text>{row.description}</Text>,
              },
              {
                key: 'years',
                header: 'Years',
                width: 90,
                render: (row) => <Text>{row.years}</Text>,
              },
              {
                key: 'lastUsed',
                header: 'Last used',
                width: 120,
                render: (row) => <Text>{row.lastUsed}</Text>,
              },
              {
                key: 'status',
                header: 'Status',
                width: 130,
                render: (row) => <StatusBadge label={row.status} />,
              },
              {
                key: 'evidence',
                header: 'Evidence',
                width: 160,
                render: (row) => <Text>{row.evidence}</Text>,
              },
            ]}
            data={skills}
            rowKey={(row) => row.id}
            emptyText="No skills have been added."
            scrollHint="Swipe horizontally to reach title, description, experience, last-used, status and evidence."
          />
          <SectionHeader
            title="Learning"
            subtitle="Progress shown from read-only seed assignments"
          />
          {state.assignments?.length ? (
            state.assignments.map((assignment) => (
              <Stack key={assignment.learning_assignment_id} gap="xs">
                <Text variant="heading">{assignment.subject}</Text>
                <Text>
                  {assignment.status} · {assignment.status_percentage}% · due {assignment.date_due}
                </Text>
              </Stack>
            ))
          ) : (
            <Text>No learning assignments are available.</Text>
          )}
          {portalError ? <Text tone="error">{portalError}</Text> : null}
        </Stack>
      </ScreenContainer>
      <BottomTabs
        items={tabs.map((key) => ({
          key,
          label: key === 'profile' ? 'My profile' : key === 'team' ? 'My team' : 'Admin',
        }))}
        selectedKey="profile"
        onSelect={selectedTab}
      />
      <SideDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        topOffset={headerHeight}
        header={<Text variant="heading">Account</Text>}
        widthFraction={0.6}
        opaqueFallback
      >
        <Stack gap="md">
          <Text>{state.profile.associate_name}</Text>
          <Button label="One Cognizant" onPress={() => void openCompanyPortal()} fullWidth />
          <Button
            label="Log out"
            variant="secondary"
            onPress={() => {
              void logout().then((success) => {
                if (success) router.replace('/login');
              });
            }}
            fullWidth
          />
        </Stack>
      </SideDrawer>
    </>
  );
}
