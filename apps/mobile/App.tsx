import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { createActivationController } from './src/activation';
import {
  AppHeader,
  Avatar,
  BottomTabs,
  Button,
  BottomSheet,
  Checkbox,
  CheckboxGroup,
  Card,
  DateField,
  DataTable,
  Dialog,
  Divider,
  EmptyState,
  ErrorState,
  Form,
  FilePickerField,
  IconButton,
  InlineAlert,
  FileRow,
  ImagePreview,
  Link,
  LoadingState,
  PhoneField,
  ProgressBar,
  ProgressLabel,
  ReadOnlyField,
  SearchField,
  Select,
  SideDrawer,
  ScreenContainer,
  SectionHeader,
  Stack,
  StatusBadge,
  StepTimeline,
  TextArea,
  TextField,
  type TextFieldHandle,
  Text,
  ThemeProvider,
  Toast,
  ValidationSummary,
} from '@cts/ui';

const demoLink = 'https://example.com/resource';
type DemoField = 'first' | 'second' | 'third';
type DemoValues = Record<DemoField, string>;
type DemoErrors = Partial<Record<DemoField, string>>;

export default function App() {
  const activationController = useMemo(
    () =>
      createActivationController(
        Platform.OS === 'android' ? 'http://10.0.2.2:3001/v1' : 'http://127.0.0.1:3001/v1',
      ),
    [],
  );
  const [activationState, setActivationState] = useState(activationController.getState());
  useEffect(() => activationController.subscribe(setActivationState), [activationController]);
  const [values, setValues] = useState<DemoValues>({ first: '', second: '', third: '' });
  const [errors, setErrors] = useState<DemoErrors>({});
  const [phone, setPhone] = useState('');
  const [search, setSearch] = useState('');
  const [skillQuery, setSkillQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [lastUsed, setLastUsed] = useState('');
  const [skipOptionalDocument, setSkipOptionalDocument] = useState(false);
  const [applications, setApplications] = useState<string[]>([]);
  const [selectedWorkspaceTab, setSelectedWorkspaceTab] = useState('profile');
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const firstFieldRef = useRef<TextFieldHandle | null>(null);
  const secondFieldRef = useRef<TextFieldHandle | null>(null);
  const thirdFieldRef = useRef<TextFieldHandle | null>(null);

  const validateValue = (value: string) =>
    value.trim().length === 0 ? 'Enter a value; whitespace alone is not valid.' : undefined;

  const validateField = (field: DemoField) => {
    setErrors((previous) => ({ ...previous, [field]: validateValue(values[field]) }));
  };

  const validateForm = () => {
    const nextErrors: DemoErrors = {
      first: validateValue(values.first),
      second: validateValue(values.second),
      third: validateValue(values.third),
    };
    setErrors(nextErrors);

    if (nextErrors.first) firstFieldRef.current?.focus();
    else if (nextErrors.second) secondFieldRef.current?.focus();
    else if (nextErrors.third) thirdFieldRef.current?.focus();
    else Alert.alert('Demo form', 'All three values are valid.');
  };

  const updateValue = (field: DemoField, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (value.trim()) setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  return (
    <ThemeProvider>
      <AppHeader
        title="Talent readiness"
        subtitle="Reusable workspace UI"
        leading={<Avatar label="Profile: Alex Example" initials="AE" size={40} />}
        trailing={
          <IconButton
            glyph="⋯"
            label="Open menu"
            onPress={() => Alert.alert('Demo menu', 'The app owns menu and logout behavior')}
          />
        }
        safeArea
      />
      <ScreenContainer scroll keyboardAvoiding safeArea={false} padding="lg">
        <Stack gap="lg">
          <SectionHeader title="UI foundation" subtitle="Theme, typography and layout primitives" />
          <Divider />
          <Text variant="heading">Scaled heading</Text>
          <Text>Body text remains readable under the caller's font scaling preferences.</Text>
          <Text tone="error" variant="error">
            Example validation feedback is visible as text, not by colour alone.
          </Text>
          <SectionHeader
            title="US-01 Activate account"
            subtitle="Fictional identity verification then supplied company authentication"
          />
          {activationState.error ? (
            <ErrorState
              title="Account activation"
              message={activationState.error}
              retryLabel="Dismiss"
              onRetry={() => activationController.clearError()}
            />
          ) : null}
          {activationState.stage === 'company-auth' ? (
            <Card
              header={<Text variant="heading">Identity matched</Text>}
              actions={
                <Stack gap="sm">
                  <Button
                    label="Continue to company authentication"
                    onPress={() =>
                      Alert.alert(
                        'Company authentication',
                        'This demo stops before real SSO; a production provider supplies the next step.',
                      )
                    }
                    fullWidth
                    minimumHeight={54}
                  />
                  <Button
                    label="Cancel SSO"
                    variant="secondary"
                    onPress={() => activationController.cancelCompanyAuth()}
                    fullWidth
                  />
                </Stack>
              }
            >
              <Text>The fictional identity was accepted. Company SSO is not configured.</Text>
            </Card>
          ) : (
            <Form pending={activationState.stage === 'pending'}>
              <TextField
                label="Email"
                value={activationState.email}
                onChangeText={activationController.setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                required
                helpText="Use a fictional seed email."
              />
              <TextField
                label="Associate ID"
                value={activationState.associateId}
                onChangeText={activationController.setAssociateId}
                keyboardType="number-pad"
                required
                helpText="Enter the 6 or 7 digit string ID."
              />
              <Button
                label="Activate account"
                onPress={() => void activationController.submit()}
                loading={activationState.stage === 'pending'}
                fullWidth
                minimumHeight={54}
              />
            </Form>
          )}
          <SectionHeader title="Actions" subtitle="UI-03 button and link examples" />
          <Stack gap="md">
            <Button
              label="Unlock with biometrics"
              onPress={() => Alert.alert('Demo action', 'Unlock with biometrics')}
              fullWidth
              minimumHeight={54}
            />
            <Button
              label="Continue with company account"
              onPress={() => Alert.alert('Demo action', 'Continue with company account')}
              variant="secondary"
              fullWidth
              minimumHeight={54}
            />
            <Button
              label="First visit? Activate your account"
              onPress={() => Alert.alert('Demo action', 'Activate your account')}
              variant="text"
              fullWidth
              minimumHeight={54}
            />
            <Button
              label="Continue with the available organisation sign-in option"
              onPress={() => Alert.alert('Demo action', 'Long-label button')}
              fullWidth
              minimumHeight={54}
            />
          </Stack>
          <Stack direction="row" alignItems="center" gap="sm">
            <IconButton
              glyph="⋯"
              label="More actions"
              onPress={() => Alert.alert('Demo action', 'More actions')}
            />
            <Link
              label="Open example resource"
              href={demoLink}
              external
              onPress={(href) => Alert.alert('Demo link', href)}
            />
          </Stack>
          <SectionHeader
            title="Form fields"
            subtitle="Caller-owned values and validation (UI-04)"
          />
          <Form>
            <TextField
              ref={firstFieldRef}
              label="First value"
              value={values.first}
              onChangeText={(value) => updateValue('first', value)}
              onBlur={() => validateField('first')}
              required
              helpText="Enter any non-whitespace value."
              error={errors.first}
              returnKeyType="next"
            />
            <TextField
              ref={secondFieldRef}
              label="Second value"
              value={values.second}
              onChangeText={(value) => updateValue('second', value)}
              onBlur={() => validateField('second')}
              required
              helpText="Validation is supplied by this screen."
              error={errors.second}
              returnKeyType="next"
            />
            <TextArea
              ref={thirdFieldRef}
              label="Third value"
              value={values.third}
              onChangeText={(value) => updateValue('third', value)}
              onBlur={() => validateField('third')}
              required
              helpText="This is a controlled multiline field."
              error={errors.third}
            />
            <ReadOnlyField label="Read-only example" value="Value supplied by the caller" />
            <Button
              label="Validate three values"
              onPress={validateForm}
              fullWidth
              minimumHeight={54}
            />
          </Form>
          <SectionHeader
            title="Search and selection"
            subtitle="Controlled queries and stable option IDs (UI-05)"
          />
          <Form>
            <PhoneField
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              helpText="The phone keyboard is a platform hint; formatting is caller-owned."
            />
            <SearchField
              label="Search"
              value={search}
              onChangeText={setSearch}
              noResults={search.length > 0 && !'profile skills'.includes(search.toLowerCase())}
            />
            <Select
              label="Skill"
              options={[
                { id: 'react-native', label: 'React Native' },
                { id: 'typescript', label: 'TypeScript' },
                { id: 'accessibility', label: 'Accessibility' },
              ]}
              value={selectedSkill}
              onValueChange={setSelectedSkill}
              searchValue={skillQuery}
              onSearchChange={setSkillQuery}
              helpText="Selection uses stable IDs; labels may change independently."
            />
            <DateField
              label="Last used"
              value={lastUsed}
              onChangeText={setLastUsed}
              maxDate="2030-12-31"
              helpText="Date-only value in YYYY-MM-DD format; no timezone conversion."
            />
          </Form>
          <SectionHeader
            title="Checkboxes and feedback"
            subtitle="Controlled selections and reusable error summary (UI-06)"
          />
          <ValidationSummary
            title="Review two demo choices"
            items={[
              {
                id: 'optional-document',
                label: 'Optional document',
                message: skipOptionalDocument
                  ? 'Skip is selected.'
                  : 'Current choice is not to skip.',
              },
              {
                id: 'applications',
                label: 'Applications',
                message:
                  applications.length === 0
                    ? 'Select at least one independent application.'
                    : `${applications.length} selected.`,
              },
            ]}
            onItemPress={(id) => Alert.alert('Linked summary item', `Focus or navigate to ${id}.`)}
          />
          <Form>
            <Checkbox
              label="Skip optional document"
              checked={skipOptionalDocument}
              onChange={setSkipOptionalDocument}
              helpText="The UI library does not decide whether this choice is valid."
            />
            <CheckboxGroup
              label="Independent applications"
              options={[
                { id: 'application-a', label: 'Application A' },
                { id: 'application-b', label: 'Application B' },
                { id: 'application-c', label: 'Application C' },
              ]}
              value={applications}
              onValueChange={setApplications}
              required
              helpText="Independent choices do not imply application roles."
            />
          </Form>
          <SectionHeader
            title="Cards and alerts"
            subtitle="Consumer-supplied status and evidence (UI-08)"
          />
          <Card
            header={
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Text variant="heading">Staffing evidence</Text>
                <StatusBadge label="Approved" tone="success" />
              </Stack>
            }
            actions={
              <Button
                label="Review evidence"
                onPress={() => Alert.alert('Demo card', 'Evidence action supplied by the app')}
                fullWidth
              />
            }
          >
            <Text>Generic card content remains caller-owned.</Text>
            <StatusBadge label="Pending" tone="warning" />
            <StatusBadge label="Rejected" tone="error" />
          </Card>
          <InlineAlert
            title="Review required"
            message="This sample alert is presented without taking focus."
            severity="warning"
            actionLabel="Open details"
            onAction={() => Alert.alert('Demo alert', 'Alert action supplied by the app')}
          />
          <SectionHeader
            title="Progress"
            subtitle="Approved values and separately requested values (UI-09)"
          />
          <ProgressLabel
            label="Approved 25%"
            current={25}
            max={100}
            testID="approved-progress-label"
          />
          <ProgressBar current={25} max={100} label="Approved progress" />
          <ProgressLabel
            label="Requested change"
            current={25}
            max={100}
            pendingValue={75}
            proposedLabel="Requested"
          />
          <ProgressLabel label="Completed" current={100} max={100} completedLabel="Completed" />
          <ProgressBar current={100} max={100} label="Completed progress" />
          <SectionHeader
            title="Onboarding and workspace tabs"
            subtitle="Supplied states and callback-only navigation (UI-10)"
          />
          <StepTimeline
            items={[
              { id: 'account', label: 'Account', state: 'completed' },
              { id: 'profile', label: 'Profile', state: 'current', description: 'Current step' },
              { id: 'review', label: 'Review', state: 'future', description: 'Not available yet' },
            ]}
            onItemPress={(id) => Alert.alert('Timeline', `Selected supplied step: ${id}`)}
          />
          <BottomTabs
            items={[
              { key: 'profile', label: 'Profile' },
              { key: 'applications', label: 'Applications', badgeLabel: '2 new' },
              { key: 'settings', label: 'Settings' },
            ]}
            selectedKey={selectedWorkspaceTab}
            onSelect={(key) => {
              setSelectedWorkspaceTab(key);
              Alert.alert('Workspace tab', `Selected supplied key: ${key}`);
            }}
            safeArea={false}
          />
          <SectionHeader
            title="Mobile table"
            subtitle="Generic rows and caller-defined cells (UI-11)"
          />
          <DataTable
            columns={[
              {
                key: 'title',
                header: 'Title',
                width: 180,
                render: (row: { title: string }) => <Text>{row.title}</Text>,
              },
              {
                key: 'description',
                header: 'Description',
                width: 260,
                render: (row: { description: string }) => <Text>{row.description}</Text>,
              },
              {
                key: 'years',
                header: 'Years',
                width: 100,
                render: (row: { years: number }) => <Text>{row.years}</Text>,
              },
              {
                key: 'status',
                header: 'Status',
                width: 140,
                render: (row: { status: string }) => <StatusBadge label={row.status} />,
              },
            ]}
            data={[
              {
                id: 'skill-1',
                title: 'React Native',
                description: 'Cross-platform mobile interface work',
                years: 3,
                status: 'Approved',
              },
              {
                id: 'skill-2',
                title: 'TypeScript',
                description: 'Typed application implementation',
                years: 5,
                status: 'Pending',
              },
            ]}
            rowKey={(row) => row.id}
            scrollHint="Swipe horizontally to reach every column."
          />
          <SectionHeader
            title="Overlays"
            subtitle="Controlled dismissal and supplied content (UI-12)"
          />
          <Stack direction="row" wrap="wrap" gap="sm">
            <Button label="Open drawer" onPress={() => setDrawerVisible(true)} />
            <Button label="Open dialog" onPress={() => setDialogVisible(true)} />
            <Button label="Open sheet" onPress={() => setSheetVisible(true)} />
          </Stack>
          <SideDrawer
            visible={drawerVisible}
            onClose={() => setDrawerVisible(false)}
            topOffset={96}
            header={<Text variant="heading">Workspace menu</Text>}
          >
            <Button
              label="Supplied drawer action"
              onPress={() => Alert.alert('Drawer action', 'Supplied by the app')}
              fullWidth
            />
          </SideDrawer>
          <Dialog
            visible={dialogVisible}
            title="Confirm supplied choice"
            onClose={() => setDialogVisible(false)}
          >
            <Text>The library owns no company or account policy.</Text>
          </Dialog>
          <BottomSheet
            visible={sheetVisible}
            title="Supplied sheet"
            onClose={() => setSheetVisible(false)}
          >
            <Text>Sheet content and actions remain caller-owned.</Text>
          </BottomSheet>
          <SectionHeader
            title="File presentation"
            subtitle="Picker callbacks and injected metadata (UI-13)"
          />
          <FilePickerField
            label="Evidence file"
            onPick={() => Alert.alert('File picker', 'Native picker callback supplied by the app')}
          />
          <FileRow
            name="portfolio.pdf"
            status="selected"
            detail="Caller-supplied metadata"
            onView={() => Alert.alert('File', 'View callback')}
            onReplace={() => Alert.alert('File', 'Replace callback')}
            onRemove={() => Alert.alert('File', 'Remove callback')}
          />
          <ImagePreview label="Profile image preview" fallbackLabel="Preview unavailable" />
          <SectionHeader
            title="Loading, empty and error states"
            subtitle="Reusable state presentations (UI-14)"
          />
          <LoadingState label="Loading supplied data" />
          <EmptyState
            title="No supplied items"
            message="The app decides how to add or retry."
            actionLabel="Add item"
            onAction={() => Alert.alert('Empty state', 'Action supplied by the app')}
          />
          <ErrorState
            title="Could not load data"
            message="This failure state has caller-owned recovery."
            onRetry={() => Alert.alert('Error state', 'Retry callback supplied by the app')}
          />
          <Button label="Show success toast" onPress={() => setToastVisible(true)} fullWidth />
          <Toast
            visible={toastVisible}
            title="Saved"
            message="The caller owns the state and timeout."
            severity="success"
            actionLabel="Details"
            onAction={() => Alert.alert('Toast', 'Details callback supplied by the app')}
            onClose={() => setToastVisible(false)}
          />
        </Stack>
        <StatusBar style="dark" />
      </ScreenContainer>
    </ThemeProvider>
  );
}
