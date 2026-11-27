import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { TextInput as NativeTextInput } from 'react-native';

jest.mock('react-native-safe-area-context', () => {
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

import {
  AppHeader,
  Avatar,
  BottomSheet,
  Box,
  Button,
  BottomTabs,
  Card,
  Checkbox,
  CheckboxGroup,
  DateField,
  DataTable,
  Divider,
  EmptyState,
  ErrorState,
  Dialog,
  Form,
  FormItem,
  Icon,
  IconButton,
  FilePickerField,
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
  TextArea,
  TextField,
  type DateAdapter,
  isoDateAdapter,
  InlineAlert,
  ValidationSummary,
  type TextFieldHandle,
  Text,
  ThemeProvider,
  Toast,
  StatusBadge,
  StepTimeline,
  normalizeProgress,
  lightTheme,
  mergeTheme,
  useTheme,
} from './index';

function ThemeValue() {
  const theme = useTheme();
  return <Text testID="theme-value">{theme.colors.primary}</Text>;
}

describe('UI-01 theme and primitives', () => {
  it('provides defaults and nested theme overrides', async () => {
    const view = await render(
      <ThemeProvider theme={{ colors: { primary: '#123456' }, spacing: { md: 19 } }}>
        <ThemeValue />
      </ThemeProvider>,
    );

    expect(view.getByTestId('theme-value').props.children).toBe('#123456');
  });

  it('merges overrides and defaults', () => {
    const merged = mergeTheme({ colors: { error: '#ff0000' } });
    expect(merged.colors.error).toBe('#ff0000');
    expect(merged.colors.surface).toBe(lightTheme.colors.surface);
  });

  it('renders scalable text variants and tonal overrides', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <Text variant="heading" tone="muted" testID="heading">
            Heading
          </Text>
          <Text variant="error" tone="error" testID="error">
            Error
          </Text>
          <Text variant="body" allowFontScaling={false}>
            Fixed
          </Text>
        </>
      </ThemeProvider>,
    );

    expect(view.getByTestId('heading').props.children).toBe('Heading');
    expect(view.getByTestId('error').props.children).toBe('Error');
  });

  it('supports inverse and default text tones', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <Text tone="inverse" testID="inverse">
            Inverse
          </Text>
          <Text testID="default">Default</Text>
        </>
      </ThemeProvider>,
    );

    expect(view.getByTestId('inverse').props.children).toBe('Inverse');
    expect(view.getByTestId('default').props.children).toBe('Default');
  });

  it('supports title and large-body text variants', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <Text variant="title">Title</Text>
          <Text variant="bodyLarge">Large body</Text>
        </>
      </ThemeProvider>,
    );

    expect(view.getByText('Title')).toBeTruthy();
    expect(view.getByText('Large body')).toBeTruthy();
  });

  it('distinguishes decorative and labelled icons', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <Icon glyph="○" testID="decorative" />
          <Icon glyph="✓" label="Complete" testID="labelled" />
        </>
      </ThemeProvider>,
    );

    expect(view.getByTestId('decorative').props.accessibilityLabel).toBeUndefined();
    expect(view.getByTestId('labelled').props.accessibilityLabel).toBe('Complete');
  });
});

describe('UI-07 headers and avatars', () => {
  it('composes title, subtitle and supplied leading/trailing slots with safe-area padding', async () => {
    const view = await render(
      <ThemeProvider>
        <AppHeader
          title="A very long profile and account title that may need wrapping"
          subtitle="Caller-supplied subtitle"
          leading={<IconButton glyph="‹" label="Back" onPress={jest.fn()} />}
          trailing={<IconButton glyph="⋯" label="Menu" onPress={jest.fn()} />}
          topInset={12}
          testID="app-header"
        />
      </ThemeProvider>,
    );

    const header = view.getByTestId('app-header');
    expect(header.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ paddingTop: 20, flexDirection: 'row', width: '100%' }),
      ]),
    );
    expect(view.getByRole('header').props.numberOfLines).toBe(2);
    expect(view.getByRole('button', { name: 'Back' })).toBeTruthy();
    expect(view.getByRole('button', { name: 'Menu' })).toBeTruthy();
    expect(view.getByText('Caller-supplied subtitle')).toBeTruthy();
  });

  it('uses explicit safe-area contract and allocates the title as a shrinking flex area', async () => {
    const view = await render(
      <ThemeProvider>
        <AppHeader
          title="Narrow header"
          leading={<Text>Left</Text>}
          trailing={<Text>Right</Text>}
          safeArea={false}
          testID="header-no-safe-area"
        />
      </ThemeProvider>,
    );

    expect(view.getByTestId('header-no-safe-area').props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ paddingTop: 8 })]),
    );
  });

  it('renders an accessible image avatar and falls back to initials after image failure', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <Avatar
            label="Profile: Alex Example"
            imageSource={{ uri: 'https://example.com/alex.png' }}
            initials="AE"
            testID="profile-avatar"
          />
          <Avatar label="Profile: Missing Name" initials="MN" size={64} testID="initial-avatar" />
          <Avatar label="Profile: Unknown" testID="unknown-avatar" />
        </>
      </ThemeProvider>,
    );

    expect(view.getByRole('image', { name: 'Profile: Alex Example' })).toBeTruthy();
    expect(view.getByTestId('profile-avatar-image')).toBeTruthy();
    await fireEvent(view.getByTestId('profile-avatar-image'), 'error');
    expect(view.getByText('AE')).toBeTruthy();

    expect(view.getByText('MN')).toBeTruthy();
    expect(view.getByText('?')).toBeTruthy();
  });

  it('supports custom avatar size and caller alignment styles', async () => {
    const view = await render(
      <ThemeProvider>
        <Avatar
          label="Compact profile"
          initials="CP"
          size={32}
          style={{ alignSelf: 'flex-end' }}
          testID="compact-avatar"
        />
      </ThemeProvider>,
    );
    expect(view.getByTestId('compact-avatar').props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ height: 32, width: 32, borderRadius: 16 }),
        expect.objectContaining({ alignSelf: 'flex-end' }),
      ]),
    );
  });
});

describe('UI-09 progress indicators and labels', () => {
  it('normalizes approved progress deterministically and exposes numeric accessibility values', async () => {
    expect(normalizeProgress(25, 100)).toEqual({
      current: 25,
      max: 100,
      percentage: 25,
    });
    expect(normalizeProgress(75, 100).percentage).toBe(75);
    expect(normalizeProgress(150, 100).percentage).toBe(100);
    expect(normalizeProgress(-10, 100).percentage).toBe(0);
    expect(normalizeProgress(Number.NaN, 100).percentage).toBe(0);
    expect(normalizeProgress(25, Number.NaN).max).toBe(100);
    expect(normalizeProgress(25, 0).percentage).toBe(25);
    expect(normalizeProgress(25, Number.POSITIVE_INFINITY).max).toBe(100);

    const view = await render(
      <ThemeProvider>
        <ProgressBar current={25} max={100} label="Approved progress" testID="approved-progress" />
      </ThemeProvider>,
    );
    const progress = view.getByRole('progressbar', { name: 'Approved progress' });
    expect(progress.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 25,
      text: 'Approved progress',
    });
    expect(view.getByTestId('approved-progress-fill').props.style.width).toBe('25%');
  });

  it('shows 0 and 100 boundaries and never rewrites approved state from pending value', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <ProgressBar current={0} max={100} testID="zero-progress" />
          <ProgressBar current={100} max={100} testID="completed-progress" />
          <ProgressLabel
            label="Profile"
            current={25}
            max={100}
            pendingValue={75}
            proposedLabel="Requested"
            testID="profile-progress"
          />
          <ProgressLabel
            label="Complete profile"
            current={100}
            max={100}
            completedLabel="Complete"
            testID="complete-progress"
          />
        </>
      </ThemeProvider>,
    );

    expect(view.getByTestId('zero-progress').props.accessibilityValue.now).toBe(0);
    expect(view.getByTestId('completed-progress-fill').props.style.width).toBe('100%');
    expect(view.getByTestId('profile-progress-approved').props.children).toBe('25/100 approved');
    expect(view.getByText('Requested 75%')).toBeTruthy();
    expect(view.getByTestId('complete-progress-approved').props.children).toBe('Complete');
  });

  it('renders invalid numbers consistently at zero and invalid pending values as proposed 0%', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <ProgressBar
            current={Number.NaN}
            max={Number.NaN}
            label="Invalid progress"
            testID="invalid-progress"
          />
          <ProgressLabel
            label="Invalid label"
            current={Number.POSITIVE_INFINITY}
            max={-100}
            pendingValue={Number.NaN}
            testID="invalid-label"
          />
        </>
      </ThemeProvider>,
    );
    const invalid = view.getByRole('progressbar', { name: 'Invalid progress' });
    expect(invalid.props.accessibilityValue.now).toBe(0);
    expect(view.getByTestId('invalid-progress-fill').props.style.width).toBe('0%');
    expect(view.getByTestId('invalid-label-approved').props.children).toBe('0/100 approved');
    expect(view.getByText('Requested 0%')).toBeTruthy();
  });
});

describe('UI-14 loading, empty, error and toast states', () => {
  it('renders an accessible loading state with default and custom labels', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <LoadingState testID="loading-default" />
          <LoadingState label="Loading evidence" size="small" testID="loading-custom" />
        </>
      </ThemeProvider>,
    );
    expect(view.getByRole('progressbar', { name: 'Loading' })).toBeTruthy();
    expect(view.getByRole('progressbar', { name: 'Loading evidence' })).toBeTruthy();
  });

  it('renders empty and error states with optional callable and disabled actions', async () => {
    const emptyAction = jest.fn();
    const retry = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <EmptyState
            title="Nothing added"
            message="Add an item to continue."
            actionLabel="Add item"
            onAction={emptyAction}
            testID="empty-state"
          />
          <EmptyState title="Presentation empty" actionLabel="Unavailable" />
          <ErrorState
            title="Could not load"
            message="Try the supplied retry action."
            onRetry={retry}
            testID="error-state"
          />
          <ErrorState title="Read-only error" message="No retry supplied." />
        </>
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByRole('button', { name: 'Add item' }));
    expect(emptyAction).toHaveBeenCalledTimes(1);
    expect(
      view.getByRole('button', { name: 'Unavailable' }).props.accessibilityState.disabled,
    ).toBe(true);
    await fireEvent.press(view.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('renders controlled toast severity, action and close states', async () => {
    const action = jest.fn();
    const close = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <Toast
            visible
            title="Success"
            message="The demo completed."
            severity="success"
            actionLabel="Details"
            onAction={action}
            onClose={close}
            bottomInset={12}
            testID="success-toast"
          />
          <Toast visible title="Hidden action" severity="error" actionLabel="Unavailable" />
          <Toast visible={false} title="Not rendered" testID="hidden-toast" />
        </>
      </ThemeProvider>,
    );
    expect(view.getByText('Success')).toBeTruthy();
    expect(view.getByText('The demo completed.')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Details' }));
    await fireEvent.press(view.getByRole('button', { name: 'Close' }));
    expect(action).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
    expect(view.queryByTestId('hidden-toast')).toBeNull();
  });

  it('covers toast default severity and safe-area behavior', async () => {
    const view = await render(
      <ThemeProvider>
        <Toast
          visible
          title="Default toast"
          severity="warning"
          safeArea={false}
          testID="warning-toast"
        />
      </ThemeProvider>,
    );
    expect(view.getByTestId('warning-toast').props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ bottom: 16 })]),
    );
  });
});

describe('UI-11 mobile data table', () => {
  it('supports custom header nodes and omitted scrolling hints', async () => {
    const view = await render(
      <ThemeProvider>
        <DataTable
          columns={[
            {
              key: 'name',
              header: <Text testID="custom-header">Custom header</Text>,
              width: 180,
              render: (row: { name: string }) => <Text>{row.name}</Text>,
            },
          ]}
          data={[{ name: 'Custom row' }]}
          rowKey={(row) => row.name}
        />
      </ThemeProvider>,
    );
    expect(view.getByTestId('custom-header')).toBeTruthy();
    expect(view.getByText('Custom row')).toBeTruthy();
  });

  it('renders generic headings, stable-row cells and horizontal scrolling hint', async () => {
    type Row = { id: string; title: string; status: string };
    const rows: readonly Row[] = [
      { id: 'skill-a', title: 'React Native', status: 'Approved' },
      {
        id: 'skill-b',
        title: 'A very long description that must remain reachable',
        status: 'Pending',
      },
    ];
    const view = await render(
      <ThemeProvider>
        <DataTable<Row>
          columns={[
            {
              key: 'title',
              header: 'Title / description',
              width: 240,
              render: (row) => <Text>{row.title}</Text>,
            },
            {
              key: 'status',
              header: 'Status',
              width: 120,
              render: (row) => <Text>{row.status}</Text>,
            },
          ]}
          data={rows}
          rowKey={(row) => row.id}
          scrollHint="Swipe horizontally to reach every column."
          testID="skills-table"
        />
      </ThemeProvider>,
    );
    expect(view.getByText('Title / description')).toBeTruthy();
    expect(view.getByText('React Native')).toBeTruthy();
    expect(view.getByText('A very long description that must remain reachable')).toBeTruthy();
    expect(view.getByText('Approved')).toBeTruthy();
    expect(view.getByText('Swipe horizontally to reach every column.')).toBeTruthy();
    expect(view.getByTestId('skills-table-scroll').props.horizontal).toBe(true);
  });

  it('renders a caller-supplied empty state and supports stable row identity', async () => {
    const view = await render(
      <ThemeProvider>
        <DataTable
          columns={[
            {
              key: 'name',
              header: 'Name',
              width: 200,
              render: (row: { name: string }) => row.name,
            },
          ]}
          data={[]}
          rowKey={(row: { name: string }) => row.name}
          emptyText="No skills have been added."
        />
      </ThemeProvider>,
    );
    expect(view.getByLabelText('No skills have been added.')).toBeTruthy();
  });
});

describe('UI-12 drawer, dialog and bottom sheet', () => {
  it('covers overlay defaults, opaque fallback and backdrop-disabled policies', async () => {
    const drawerClose = jest.fn();
    const dialogClose = jest.fn();
    const sheetClose = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <SideDrawer
            visible
            onClose={drawerClose}
            opaqueFallback
            motionType="none"
            closeOnBackdrop={false}
            testID="opaque-drawer"
          >
            <Text>Opaque drawer</Text>
          </SideDrawer>
          <Dialog visible title="Default dialog" onClose={dialogClose} closeOnBackdrop={false}>
            <Text>Dialog body</Text>
          </Dialog>
          <BottomSheet visible title="Default sheet" onClose={sheetClose} closeLabel="Done">
            <Text>Sheet body</Text>
          </BottomSheet>
        </>
      </ThemeProvider>,
    );
    expect(view.getByText('Opaque drawer')).toBeTruthy();
    expect(view.getByText('Dialog body')).toBeTruthy();
    expect(view.getByText('Sheet body')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Dismiss sheet backdrop' }));
    await fireEvent.press(view.getByRole('button', { name: 'Done' }));
    expect(sheetClose).toHaveBeenCalledTimes(2);
  });

  it('renders a controlled 60% side drawer and dismissal callbacks', async () => {
    const onClose = jest.fn();
    const view = await render(
      <ThemeProvider>
        <SideDrawer
          visible
          onClose={onClose}
          topOffset={72}
          widthFraction={0.6}
          header={<Text>Workspace menu</Text>}
          testID="side-drawer"
        >
          <Button label="Supplied action" onPress={jest.fn()} />
        </SideDrawer>
      </ThemeProvider>,
    );
    expect(view.getByText('Workspace menu')).toBeTruthy();
    await fireEvent.press(view.getByTestId('side-drawer-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);

    const closed = await render(
      <ThemeProvider>
        <SideDrawer visible={false} onClose={onClose} testID="hidden-drawer">
          <Text>Hidden content</Text>
        </SideDrawer>
      </ThemeProvider>,
    );
    expect(closed.queryByText('Hidden content')).toBeNull();
  });

  it('supports dialog and sheet close callbacks plus disabled backdrop dismissal', async () => {
    const dialogClose = jest.fn();
    const sheetClose = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <Dialog
            visible
            title="Confirm choice"
            onClose={dialogClose}
            closeLabel="Cancel"
            motionType="none"
            testID="confirm-dialog"
          >
            <Text>Supplied dialog content.</Text>
          </Dialog>
          <BottomSheet
            visible
            title="Evidence actions"
            onClose={sheetClose}
            closeOnBackdrop={false}
            motionType="none"
            testID="evidence-sheet"
          >
            <Text>Supplied sheet content.</Text>
          </BottomSheet>
        </>
      </ThemeProvider>,
    );
    expect(view.getByText('Supplied dialog content.')).toBeTruthy();
    expect(view.getByText('Supplied sheet content.')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Cancel' }));
    await fireEvent.press(view.getByRole('button', { name: 'Close' }));
    expect(dialogClose).toHaveBeenCalledTimes(1);
    expect(sheetClose).toHaveBeenCalledTimes(1);
  });
});

describe('UI-13 file presentation', () => {
  it('covers file picker defaults and rows without optional actions or image sources', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <FilePickerField
            label="Default picker"
            onPick={jest.fn()}
            disabled
            required
            error="Choose a file"
          />
          <FileRow name="No actions.pdf" status="pending" detail="Waiting" />
          <ImagePreview label="No selected image" />
        </>
      </ThemeProvider>,
    );
    expect(view.getByText('Choose file')).toBeTruthy();
    expect(view.getByText('Pending — Waiting')).toBeTruthy();
    expect(view.getByText('Preview unavailable')).toBeTruthy();
  });

  it('injects file-picker callbacks and selected/error/pending row actions', async () => {
    const onPick = jest.fn();
    const onView = jest.fn();
    const onReplace = jest.fn();
    const onRemove = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <FilePickerField
            label="Evidence file"
            onPick={onPick}
            helpText="Native selection is supplied by the app."
            testID="evidence-picker"
          />
          <FileRow
            name="portfolio.pdf"
            status="selected"
            detail="2 MB"
            onView={onView}
            onReplace={onReplace}
            onRemove={onRemove}
            testID="selected-file"
          />
          <FileRow
            name="missing.pdf"
            status="error"
            detail="Selection cancelled"
            testID="cancelled-file"
          />
          <FileRow name="upload.pdf" status="pending" detail="Waiting" testID="pending-file" />
        </>
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByTestId('evidence-picker'));
    expect(onPick).toHaveBeenCalledTimes(1);
    await fireEvent.press(view.getByRole('button', { name: 'View' }));
    await fireEvent.press(view.getByRole('button', { name: 'Replace' }));
    await fireEvent.press(view.getByRole('button', { name: 'Remove' }));
    expect(onView).toHaveBeenCalledTimes(1);
    expect(onReplace).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(view.getByText('Error — Selection cancelled')).toBeTruthy();
  });

  it('renders image preview and falls back after loading failure', async () => {
    const view = await render(
      <ThemeProvider>
        <ImagePreview
          label="Selected profile image"
          source={{ uri: 'https://example.com/profile.png' }}
          fallbackLabel="Image unavailable"
          testID="profile-preview"
        />
      </ThemeProvider>,
    );
    expect(view.getByRole('image', { name: 'Selected profile image' })).toBeTruthy();
    await fireEvent(view.getByTestId('profile-preview-image'), 'error');
    expect(view.getByText('Image unavailable')).toBeTruthy();
  });

  it('guards pending, disabled and form-pending file pickers', async () => {
    const onPick = jest.fn();
    const view = await render(
      <ThemeProvider>
        <Form pending>
          <FilePickerField
            label="Pending evidence"
            onPick={onPick}
            pending
            testID="pending-picker"
          />
        </Form>
      </ThemeProvider>,
    );
    const picker = view.getByTestId('pending-picker');
    expect(picker.props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(picker);
    expect(onPick).not.toHaveBeenCalled();
  });
});

describe('UI-10 timeline and bottom tabs', () => {
  it('shows completed, current and future timeline states and guards future/unavailable items', async () => {
    const onItemPress = jest.fn();
    const view = await render(
      <ThemeProvider>
        <StepTimeline
          items={[
            { id: 'account', label: 'Account', state: 'completed' },
            { id: 'profile', label: 'Profile', state: 'current', description: 'Add details' },
            { id: 'review', label: 'Review', state: 'future', description: 'Later step' },
            { id: 'held', label: 'Unavailable', state: 'completed', disabled: true },
          ]}
          onItemPress={onItemPress}
          testID="onboarding"
        />
      </ThemeProvider>,
    );

    expect(
      view.getByRole('button', { name: 'Account, completed' }).props.accessibilityState,
    ).toEqual({
      disabled: false,
      selected: false,
    });
    expect(view.getByRole('button', { name: 'Profile, current' }).props.accessibilityState).toEqual(
      {
        disabled: false,
        selected: true,
      },
    );
    expect(
      view.getByRole('button', { name: 'Review, future' }).props.accessibilityState.disabled,
    ).toBe(true);
    await fireEvent.press(view.getByRole('button', { name: 'Profile, current' }));
    await fireEvent.press(view.getByRole('button', { name: 'Review, future' }));
    await fireEvent.press(view.getByRole('button', { name: 'Unavailable, completed' }));
    expect(onItemPress).toHaveBeenCalledTimes(1);
    expect(onItemPress).toHaveBeenCalledWith('profile');
  });

  it('renders supplied one, two and three tab subsets without reserved empty tabs', async () => {
    const onSelect = jest.fn();
    const oneTabView = await render(
      <ThemeProvider>
        <BottomTabs
          items={[{ key: 'profile', label: 'Profile' }]}
          selectedKey="profile"
          onSelect={onSelect}
          bottomInset={4}
          testID="one-tabs"
        />
      </ThemeProvider>,
    );
    expect(oneTabView.getByTestId('one-tabs-tab-profile').props.style.width).toBe('100%');

    const twoTabView = await render(
      <ThemeProvider>
        <BottomTabs
          items={[
            { key: 'home', label: 'Home' },
            { key: 'applications', label: 'Applications', badgeLabel: '2 new' },
          ]}
          selectedKey="applications"
          onSelect={onSelect}
          safeArea={false}
          testID="two-tabs"
        />
      </ThemeProvider>,
    );
    expect(twoTabView.getByTestId('two-tabs-tab-home').props.style.width).toBe('50%');
    await fireEvent.press(twoTabView.getByRole('tab', { name: 'Applications, 2 new' }));
    expect(onSelect).toHaveBeenCalledWith('applications');

    const threeTabView = await render(
      <ThemeProvider>
        <BottomTabs
          items={[
            { key: 'home', label: 'Home', icon: <Icon glyph="⌂" /> },
            { key: 'profile', label: 'Profile' },
            { key: 'settings', label: 'Settings', disabled: true },
          ]}
          selectedKey="home"
          onSelect={onSelect}
          testID="three-tabs"
        />
      </ThemeProvider>,
    );
    expect(
      parseFloat(threeTabView.getByTestId('three-tabs-tab-home').props.style.width),
    ).toBeCloseTo(100 / 3, 10);
    expect(threeTabView.getByRole('tab', { name: 'Home' }).props.accessibilityState.selected).toBe(
      true,
    );
    await fireEvent.press(threeTabView.getByRole('tab', { name: 'Settings' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('renders no empty tab controls for an empty supplied subset', async () => {
    const view = await render(
      <ThemeProvider>
        <BottomTabs items={[]} selectedKey="" onSelect={jest.fn()} testID="empty-tabs" />
      </ThemeProvider>,
    );
    expect(view.getByTestId('empty-tabs')).toBeTruthy();
    expect(view.queryAllByRole('tab')).toHaveLength(0);
  });
});

describe('UI-08 cards, badges and alerts', () => {
  it('composes variable card header, body and action slots', async () => {
    const onPress = jest.fn();
    const view = await render(
      <ThemeProvider>
        <Card
          header={<Text variant="heading">Staffing evidence</Text>}
          testID="staffing-card"
          actions={<Button label="Review evidence" onPress={onPress} />}
        >
          <Text>Variable evidence content that may wrap.</Text>
          <StatusBadge label="Approved" tone="success" testID="approved-badge" />
        </Card>
      </ThemeProvider>,
    );

    expect(view.getByTestId('staffing-card')).toBeTruthy();
    expect(view.getByText('Staffing evidence')).toBeTruthy();
    expect(view.getByText('Variable evidence content that may wrap.')).toBeTruthy();
    expect(view.getByLabelText('Approved')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Review evidence' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders text-based supplied statuses and warning/error badges', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <StatusBadge label="Pending" tone="warning" />
          <StatusBadge label="Rejected" tone="error" />
          <StatusBadge label="No explicit tone" />
        </>
      </ThemeProvider>,
    );
    expect(view.getByText('Pending')).toBeTruthy();
    expect(view.getByText('Rejected')).toBeTruthy();
    expect(view.getByText('No explicit tone')).toBeTruthy();
  });

  it('announces error alerts without taking focus and keeps supplied actions callable', async () => {
    const onAction = jest.fn();
    const view = await render(
      <ThemeProvider>
        <InlineAlert
          title="Action required"
          message="The supplied evidence needs review."
          severity="error"
          actionLabel="Review"
          onAction={onAction}
          testID="error-alert"
        />
      </ThemeProvider>,
    );
    const alert = view.getByTestId('error-alert');
    expect(alert.props.accessibilityRole).toBe('alert');
    expect(alert.props.accessibilityLiveRegion).toBe('assertive');
    expect(view.getByText('Action required')).toBeTruthy();
    expect(view.getByText('The supplied evidence needs review.')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Review' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('supports neutral alert semantics and disabled presentation-only actions', async () => {
    const view = await render(
      <ThemeProvider>
        <>
          <InlineAlert title="Information" severity="info" message="Read-only information." />
          <InlineAlert
            title="Success"
            severity="success"
            actionLabel="Details"
            testID="presentation-alert"
          />
          <InlineAlert
            title="Warning"
            severity="warning"
            message="Supplied warning text."
            actionLabel="Acknowledge"
            onAction={jest.fn()}
          />
          <Card testID="empty-card" style={{ marginTop: 8 }} />
        </>
      </ThemeProvider>,
    );
    expect(view.getByText('Read-only information.')).toBeTruthy();
    expect(view.getByText('Warning')).toBeTruthy();
    expect(view.getByText('Supplied warning text.')).toBeTruthy();
    expect(view.getByTestId('empty-card')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Details' }).props.accessibilityState.disabled).toBe(
      true,
    );
  });
});

describe('UI-02 layout primitives', () => {
  it('composes boxes, stacks and a section header', async () => {
    const view = await render(
      <ThemeProvider>
        <Box padding="lg" testID="box">
          <SectionHeader title="Profile" subtitle="Personal details" />
          <Stack direction="row" gap="sm" testID="stack">
            <Text>One</Text>
            <Text>Two</Text>
          </Stack>
          <Divider inset="sm" testID="divider" />
        </Box>
      </ThemeProvider>,
    );

    expect(view.getByRole('header', { name: 'Profile' })).toBeTruthy();
    expect(view.getByTestId('box')).toBeTruthy();
  });
});

describe('UI-03 actions', () => {
  it('renders each button variant at the touch target minimum and calls its callback', async () => {
    const onPress = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <Button label="Primary action" onPress={onPress} testID="primary" />
          <Button label="Secondary action" onPress={onPress} variant="secondary" />
          <Button
            label="Text action"
            onPress={onPress}
            variant="text"
            style={{ minHeight: 24 }}
            testID="short-style"
          />
        </>
      </ThemeProvider>,
    );

    expect(view.getByRole('button', { name: 'Primary action' }).props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ minHeight: 48 })]),
    );
    expect(view.getByTestId('short-style').props.style.at(-1).minHeight).toBe(48);
    await fireEvent.press(view.getByRole('button', { name: 'Primary action' }));
    await fireEvent.press(view.getByRole('button', { name: 'Secondary action' }));
    await fireEvent.press(view.getByRole('button', { name: 'Text action' }));
    expect(onPress).toHaveBeenCalledTimes(3);
  });

  it('supports equal 54px full-width actions and wrapping long labels', async () => {
    const view = await render(
      <ThemeProvider>
        <Stack>
          <Button
            label="Continue with company account"
            onPress={jest.fn()}
            fullWidth
            minimumHeight={54}
            testID="login-one"
          />
          <Button
            label="Continue with the available organisation sign-in option"
            onPress={jest.fn()}
            fullWidth
            minimumHeight={54}
            testID="login-two"
          />
        </Stack>
      </ThemeProvider>,
    );

    for (const testID of ['login-one', 'login-two']) {
      const style = view.getByTestId(testID).props.style;
      expect(style).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ minHeight: 54, width: '100%', alignSelf: 'stretch' }),
        ]),
      );
    }
    expect(
      view.getByRole('button', {
        name: 'Continue with the available organisation sign-in option',
      }),
    ).toBeTruthy();
  });

  it('preserves the button label and exposes busy/disabled state while loading', async () => {
    const onPress = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <Button label="Saving profile" onPress={onPress} loading testID="loading-button" />
          <Button label="Unavailable" onPress={onPress} disabled testID="disabled-button" />
        </>
      </ThemeProvider>,
    );
    const loadingButton = view.getByRole('button', { name: 'Saving profile' });
    const disabledButton = view.getByRole('button', { name: 'Unavailable' });

    expect(loadingButton.props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(view.getByTestId('loading-button-loading-indicator')).toBeTruthy();
    expect(disabledButton.props.accessibilityState).toEqual({ disabled: true, busy: false });
    await fireEvent.press(loadingButton);
    await fireEvent.press(disabledButton);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders a labelled icon button and guards disabled and loading presses', async () => {
    const onPress = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <IconButton glyph="⋯" label="More actions" onPress={onPress} testID="icon-button" />
          <IconButton
            glyph="✓"
            label="Complete"
            onPress={onPress}
            disabled
            testID="disabled-icon-button"
          />
          <IconButton glyph="↻" label="Refreshing" onPress={onPress} loading />
        </>
      </ThemeProvider>,
    );
    const iconButton = view.getByRole('button', { name: 'More actions' });
    expect(iconButton.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ minHeight: 48, minWidth: 48 })]),
    );
    await fireEvent.press(iconButton);
    await fireEvent.press(view.getByRole('button', { name: 'Complete' }));
    await fireEvent.press(view.getByRole('button', { name: 'Refreshing' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('calls the supplied link callback without opening or interpreting its destination', async () => {
    const onPress = jest.fn();
    const href = 'https://example.com/resource';
    const view = await render(
      <ThemeProvider>
        <>
          <Link label="Open example resource" href={href} onPress={onPress} external />
          <Link label="Disabled link" href={href} onPress={onPress} disabled />
        </>
      </ThemeProvider>,
    );
    const link = view.getByRole('link', { name: 'Open example resource' });

    expect(link.props.accessibilityHint).toBe('Opens an external destination.');
    await fireEvent.press(link);
    await fireEvent.press(view.getByRole('link', { name: 'Disabled link' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(href);
  });
});

describe('UI-04 form fields', () => {
  it('renders controlled values and associates persistent labels and caller errors', async () => {
    const ref = React.createRef<TextFieldHandle | null>();
    const onChangeText = jest.fn();
    const onBlur = jest.fn();
    const view = await render(
      <ThemeProvider>
        <TextField
          ref={ref}
          label="Display name"
          value="Existing value"
          onChangeText={onChangeText}
          onBlur={onBlur}
          required
          helpText="Use a name reviewers can recognise."
          error="Whitespace-only values are not valid."
          testID="display-name"
        />
      </ThemeProvider>,
    );
    const input = view.getByTestId('display-name');
    const error = view.getByText('Error: Whitespace-only values are not valid.');

    expect(view.getByText(/Display name/)).toBeTruthy();
    expect(view.getByText('Use a name reviewers can recognise.')).toBeTruthy();
    expect(input.props.accessibilityLabel).toBe('Display name');
    expect(input.props.accessibilityLabelledBy).toBe(
      `${input.props.nativeID.replace('-input', '')}-label`,
    );
    expect(input.props.accessibilityHint).toContain('Error: Whitespace-only values are not valid.');
    expect(error.props.accessibilityRole).toBe('alert');
    expect(error.props.accessibilityLiveRegion).toBe('polite');
    expect(input.props.value).toBe('Existing value');
    expect(ref.current).not.toBeNull();

    await fireEvent.changeText(input, '   ');
    await fireEvent(input, 'blur');
    expect(onChangeText).toHaveBeenCalledWith('   ');
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(input.props.value).toBe('Existing value');
  });

  it('lets the caller focus an input through its forwarded native ref', async () => {
    const ref = React.createRef<TextFieldHandle | null>();
    const focus = jest
      .spyOn(NativeTextInput.State, 'focusTextInput')
      .mockImplementation(() => undefined);
    const blur = jest
      .spyOn(NativeTextInput.State, 'blurTextInput')
      .mockImplementation(() => undefined);
    await render(
      <ThemeProvider>
        <TextField label="First invalid field" value="" onChangeText={jest.fn()} ref={ref} />
      </ThemeProvider>,
    );

    expect(typeof ref.current?.focus).toBe('function');
    ref.current?.focus();
    ref.current?.blur();
    expect(focus).toHaveBeenCalledTimes(1);
    expect(blur).toHaveBeenCalledTimes(1);
    focus.mockRestore();
    blur.mockRestore();
  });

  it('disables editable fields for form pending, field pending, disabled and editable flags', async () => {
    const onChangeText = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <Form pending testID="pending-form">
            <TextField
              label="Pending field"
              value="Keep this value"
              onChangeText={onChangeText}
              testID="form-pending"
            />
          </Form>
          <TextField
            label="Locally pending field"
            value=""
            onChangeText={onChangeText}
            pending
            testID="local-pending"
          />
          <TextField
            label="Disabled field"
            value=""
            onChangeText={onChangeText}
            disabled
            testID="disabled-field"
          />
          <TextField
            label="Read-only editable flag"
            value=""
            onChangeText={onChangeText}
            editable={false}
            testID="not-editable"
          />
        </>
      </ThemeProvider>,
    );

    for (const testID of ['form-pending', 'local-pending', 'disabled-field', 'not-editable']) {
      expect(view.getByTestId(testID).props.editable).toBe(false);
      expect(view.getByTestId(testID).props.accessibilityState.disabled).toBe(true);
      await fireEvent.changeText(view.getByTestId(testID), 'ignored');
    }

    expect(view.getByTestId('pending-form')).toBeTruthy();
    expect(onChangeText).not.toHaveBeenCalled();
  });

  it('renders text areas as controlled multiline inputs and read-only values without edit callbacks', async () => {
    const onChangeText = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <TextArea
            label="Long answer"
            value="Caller-owned text"
            onChangeText={onChangeText}
            numberOfLines={5}
            testID="long-answer"
          />
          <ReadOnlyField
            label="Reference value"
            value="Visible read-only value"
            helpText="This value cannot be edited here."
            testID="reference-value"
          />
        </>
      </ThemeProvider>,
    );

    const textarea = view.getByTestId('long-answer');
    expect(textarea.props.multiline).toBe(true);
    expect(textarea.props.numberOfLines).toBe(5);
    expect(textarea.props.value).toBe('Caller-owned text');
    expect(view.getByLabelText('Reference value: Visible read-only value')).toBeTruthy();
    expect(view.queryByTestId('reference-value-input')).toBeNull();
    await fireEvent.changeText(textarea, 'Changed by caller');
    expect(onChangeText).toHaveBeenCalledWith('Changed by caller');
  });

  it('supports generic form items and optional metadata without inventing validation', async () => {
    const view = await render(
      <ThemeProvider>
        <FormItem label="Custom control">
          <Text testID="custom-control">Supplied by the caller</Text>
        </FormItem>
      </ThemeProvider>,
    );

    expect(view.getByText('Custom control')).toBeTruthy();
    expect(view.getByTestId('custom-control')).toBeTruthy();
    expect(view.queryByText(/Error:/)).toBeNull();
  });
});

describe('UI-06 checkbox groups and feedback', () => {
  it('toggles an accessible checkbox through its label and guards disabled/pending state', async () => {
    const onChange = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <Checkbox
            label="Skip optional document"
            checked={false}
            onChange={onChange}
            helpText="This choice is caller-owned."
            testID="skip-document"
          />
          <Checkbox
            label="Disabled choice"
            checked={true}
            onChange={onChange}
            disabled
            testID="disabled-choice"
          />
          <Form pending>
            <Checkbox
              label="Pending choice"
              checked={false}
              onChange={onChange}
              testID="pending-choice"
            />
          </Form>
        </>
      </ThemeProvider>,
    );

    const checkbox = view.getByRole('checkbox', { name: 'Skip optional document' });
    expect(checkbox.props.accessibilityState).toEqual({ checked: false, disabled: false });
    await fireEvent.press(checkbox);
    expect(onChange).toHaveBeenCalledWith(true);

    const disabled = view.getByRole('checkbox', { name: 'Disabled choice' });
    expect(disabled.props.accessibilityState).toEqual({ checked: true, disabled: true });
    await fireEvent.press(disabled);

    const pending = view.getByRole('checkbox', { name: 'Pending choice' });
    expect(pending.props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(pending);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('supports independent selections and stable option IDs without hardcoded roles', async () => {
    const onValueChange = jest.fn();
    const view = await render(
      <ThemeProvider>
        <CheckboxGroup
          label="Applications"
          options={[
            { id: 'application-a', label: 'Application A' },
            { id: 'application-b', label: 'Application B' },
            { id: 'application-c', label: 'Application C', disabled: true },
          ]}
          value={['application-a']}
          onValueChange={onValueChange}
          required
          helpText="Choose every applicable independent application."
          testID="applications"
        />
      </ThemeProvider>,
    );

    expect(
      view.getByRole('checkbox', { name: 'Application A' }).props.accessibilityState.checked,
    ).toBe(true);
    expect(
      view.getByRole('checkbox', { name: 'Application B' }).props.accessibilityState.checked,
    ).toBe(false);
    expect(
      view.getByRole('checkbox', { name: 'Application C' }).props.accessibilityState.disabled,
    ).toBe(true);

    await fireEvent.press(view.getByRole('checkbox', { name: 'Application B' }));
    expect(onValueChange).toHaveBeenCalledWith(['application-a', 'application-b']);
    await fireEvent.press(view.getByRole('checkbox', { name: 'Application A' }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    await fireEvent.press(view.getByRole('checkbox', { name: 'Application C' }));
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('renders understandable alert feedback and links each item to a caller focus action', async () => {
    const onItemPress = jest.fn();
    const view = await render(
      <ThemeProvider>
        <ValidationSummary
          title="There are 2 issues"
          items={[
            { id: 'document', label: 'Document', message: 'Choose an option.' },
            { id: 'applications', label: 'Applications', message: 'Select at least one.' },
          ]}
          onItemPress={onItemPress}
          testID="form-summary"
        />
      </ThemeProvider>,
    );

    expect(view.getByRole('alert')).toBeTruthy();
    expect(view.getByText('There are 2 issues')).toBeTruthy();
    expect(view.getByText('Document: Choose an option.')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Applications: Select at least one.' }));
    expect(onItemPress).toHaveBeenCalledWith('applications');
  });

  it('renders no summary for an empty error list', async () => {
    const view = await render(
      <ThemeProvider>
        <ValidationSummary items={[]} testID="empty-summary" />
      </ThemeProvider>,
    );
    expect(view.queryByTestId('empty-summary')).toBeNull();
  });
});

describe('UI-05 form controls', () => {
  it('uses a phone keyboard hint while preserving caller-controlled values', async () => {
    const onChangeText = jest.fn();
    const view = await render(
      <ThemeProvider>
        <>
          <PhoneField label="Phone number" value="5551234" onChangeText={onChangeText} />
          <PhoneField
            label="Custom phone keyboard"
            value=""
            onChangeText={onChangeText}
            keyboardType="number-pad"
          />
        </>
      </ThemeProvider>,
    );
    const input = view.getByLabelText('Phone number');

    expect(input.props.keyboardType).toBe('phone-pad');
    expect(view.getByLabelText('Custom phone keyboard').props.keyboardType).toBe('number-pad');
    expect(input.props.value).toBe('5551234');
    await fireEvent.changeText(input, '+1 555 1234');
    expect(onChangeText).toHaveBeenCalledWith('+1 555 1234');
  });

  it('clears controlled search and presents pending/no-results feedback accessibly', async () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();
    const view = await render(
      <ThemeProvider>
        <SearchField
          label="Search skills"
          value="No matching skill"
          onChangeText={onChangeText}
          onClear={onClear}
          pending
          noResults
          testID="skill-search"
        />
      </ThemeProvider>,
    );
    const input = view.getByTestId('skill-search');

    expect(input.props.accessibilityState.busy).toBe(true);
    expect(view.getByTestId('search-pending-indicator')).toBeTruthy();
    expect(view.queryByText('No results found.')).toBeNull();
    await fireEvent.press(view.getByRole('button', { name: 'Clear search' }));
    expect(onChangeText).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);

    const emptyView = await render(
      <ThemeProvider>
        <SearchField
          label="Search skills"
          value=""
          onChangeText={onChangeText}
          noResults
          noResultsText="No matching skills."
        />
      </ThemeProvider>,
    );
    expect(emptyView.getByText('No matching skills.').props.accessibilityLiveRegion).toBe('polite');

    const disabledView = await render(
      <ThemeProvider>
        <Form pending>
          <SearchField
            label="Disabled search"
            value="keep"
            onChangeText={onChangeText}
            clearable={false}
          />
        </Form>
      </ThemeProvider>,
    );
    expect(disabledView.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('filters options by label and selects by stable ID after a label changes', async () => {
    const onValueChange = jest.fn();
    const onSearchChange = jest.fn();
    const focus = jest
      .spyOn(NativeTextInput.State, 'focusTextInput')
      .mockImplementation(() => undefined);
    const initialOptions = [
      { id: 'skill-1', label: 'React Native' },
      { id: 'skill-2', label: 'TypeScript' },
      { id: 'skill-3', label: 'Disabled skill', disabled: true },
    ] as const;
    const view = await render(
      <ThemeProvider>
        <Select
          label="Skill"
          options={initialOptions}
          value={null}
          onValueChange={onValueChange}
          searchValue="react"
          onSearchChange={onSearchChange}
          testID="skill-select"
        />
      </ThemeProvider>,
    );

    await fireEvent.press(view.getByTestId('skill-select'));
    expect(view.getByRole('button', { name: 'React Native' })).toBeTruthy();
    expect(view.queryByRole('button', { name: 'TypeScript' })).toBeNull();
    await fireEvent.press(view.getByRole('button', { name: 'React Native' }));
    expect(onValueChange).toHaveBeenCalledWith('skill-1');

    const relabelledView = await render(
      <ThemeProvider>
        <Select
          label="Skill"
          options={[{ id: 'skill-1', label: 'React Native Mobile' }]}
          value="skill-1"
          onValueChange={onValueChange}
          searchValue=""
          onSearchChange={onSearchChange}
          testID="relabelled-select"
        />
      </ThemeProvider>,
    );
    expect(
      relabelledView.getByRole('combobox', { name: 'Skill, React Native Mobile' }),
    ).toBeTruthy();
    focus.mockRestore();
  });

  it('does not select disabled options or accept input while the select is disabled', async () => {
    const onValueChange = jest.fn();
    const focus = jest
      .spyOn(NativeTextInput.State, 'focusTextInput')
      .mockImplementation(() => undefined);
    const view = await render(
      <ThemeProvider>
        <Select
          label="Disabled option"
          options={[
            { id: 'enabled', label: 'Enabled' },
            { id: 'disabled', label: 'Disabled', disabled: true },
          ]}
          value={null}
          onValueChange={onValueChange}
          searchValue=""
          onSearchChange={jest.fn()}
          testID="disabled-option-select"
        />
      </ThemeProvider>,
    );

    await fireEvent.press(view.getByTestId('disabled-option-select'));
    expect(view.getByRole('button', { name: 'Disabled' }).props.accessibilityState.disabled).toBe(
      true,
    );
    await fireEvent.press(view.getByRole('button', { name: 'Disabled' }));
    expect(onValueChange).not.toHaveBeenCalled();
    focus.mockRestore();
  });

  it('supports keyboard option selection and reports no matching options', async () => {
    const onValueChange = jest.fn();
    const focus = jest
      .spyOn(NativeTextInput.State, 'focusTextInput')
      .mockImplementation(() => undefined);
    const view = await render(
      <ThemeProvider>
        <Select
          label="Expertise"
          options={[
            { id: 'basic', label: 'Basic' },
            { id: 'advanced', label: 'Advanced' },
          ]}
          value={null}
          onValueChange={onValueChange}
          searchValue=""
          onSearchChange={jest.fn()}
          testID="expertise-select"
        />
      </ThemeProvider>,
    );

    await fireEvent.press(view.getByTestId('expertise-select'));
    const search = view.getByLabelText('Search Expertise');
    await fireEvent(search, 'keyPress', {
      nativeEvent: { key: 'ArrowUp' },
      preventDefault: jest.fn(),
    });
    await fireEvent(search, 'keyPress', {
      nativeEvent: { key: 'ArrowDown' },
      preventDefault: jest.fn(),
    });
    await fireEvent(search, 'keyPress', {
      nativeEvent: { key: 'Enter' },
      preventDefault: jest.fn(),
    });
    expect(onValueChange).toHaveBeenCalledWith('basic');

    const emptyView = await render(
      <ThemeProvider>
        <Select
          label="Empty"
          options={[]}
          value={null}
          onValueChange={jest.fn()}
          searchValue="missing"
          onSearchChange={jest.fn()}
        />
      </ThemeProvider>,
    );
    await fireEvent.press(emptyView.getByRole('combobox', { name: 'Empty, no selection' }));
    expect(emptyView.getByText('No results found.')).toBeTruthy();
    focus.mockRestore();
  });

  it('validates date-only values and inclusive bounds without timezone conversion', async () => {
    const dateAdapter: DateAdapter = {
      isValid: (value) => /^\d{4}-\d{2}-\d{2}$/.test(value),
      compare: (left, right) => (left < right ? -1 : left > right ? 1 : 0),
    };
    expect(isoDateAdapter.isValid('2024-02-29')).toBe(true);
    expect(isoDateAdapter.isValid('2023-02-29')).toBe(false);
    expect(isoDateAdapter.isValid('2024-2-09')).toBe(false);
    expect(isoDateAdapter.isValid('0000-01-01')).toBe(false);
    expect(isoDateAdapter.isValid('2024-00-01')).toBe(false);
    expect(isoDateAdapter.isValid('2024-13-01')).toBe(false);
    expect(isoDateAdapter.isValid('1900-02-29')).toBe(false);
    expect(isoDateAdapter.isValid('2000-02-29')).toBe(true);
    expect(isoDateAdapter.compare('2024-01-01', '2024-01-02')).toBeLessThan(0);

    const view = await render(
      <ThemeProvider>
        <>
          <DateField
            label="Start date"
            value="2024-02-01"
            minDate="2024-02-01"
            maxDate="2024-02-29"
            onChangeText={jest.fn()}
          />
          <DateField
            label="Invalid date"
            value="2024-02-30"
            onChangeText={jest.fn()}
            testID="invalid-date"
          />
          <DateField
            label="Out of range"
            value="2024-03-01"
            maxDate="2024-02-29"
            onChangeText={jest.fn()}
            testID="out-of-range"
          />
          <DateField
            label="Custom adapter boundary"
            value="2024-02-01"
            minDate="2024-02-01"
            maxDate="2024-02-01"
            dateAdapter={dateAdapter}
            onChangeText={jest.fn()}
          />
          <DateField
            label="Before minimum"
            value="2024-01-31"
            minDate="2024-02-01"
            onChangeText={jest.fn()}
          />
          <DateField
            label="Invalid date limits"
            value=""
            minDate="2024-2-01"
            onChangeText={jest.fn()}
          />
          <DateField
            label="Reversed date limits"
            value=""
            minDate="2024-02-02"
            maxDate="2024-02-01"
            onChangeText={jest.fn()}
          />
        </>
      </ThemeProvider>,
    );

    expect(view.getAllByDisplayValue('2024-02-01')[0].props.accessibilityLabel).toBe(
      'Start date, selected date 2024-02-01',
    );
    expect(view.getByText('Error: Enter a valid date in YYYY-MM-DD format.')).toBeTruthy();
    expect(view.getByText('Error: Date must be on or before 2024-02-29.')).toBeTruthy();
    expect(view.getByText('Error: Date must be on or after 2024-02-01.')).toBeTruthy();
    expect(view.getByText('Error: Date limits must use valid YYYY-MM-DD values.')).toBeTruthy();
    expect(
      view.getByText('Error: The minimum date must not be after the maximum date.'),
    ).toBeTruthy();
  });
});

describe('UI-02 layout options', () => {
  it('supports explicit safe-area insets and a non-scrollable container', async () => {
    const view = await render(
      <ThemeProvider>
        <ScreenContainer
          scroll={false}
          keyboardAvoiding={false}
          safeArea={false}
          insets={{ top: 7, right: 8, bottom: 9, left: 10 }}
          testID="screen"
        >
          <Text>Content</Text>
        </ScreenContainer>
      </ThemeProvider>,
    );

    expect(view.getByTestId('screen')).toBeTruthy();
  });

  it('supports safe-area scrolling and custom children', async () => {
    const view = await render(
      <ThemeProvider>
        <ScreenContainer safeArea keyboardAvoiding={false}>
          <Text>Long content</Text>
        </ScreenContainer>
      </ThemeProvider>,
    );

    expect(view.getByText('Long content')).toBeTruthy();
  });

  it('supports full box and divider overrides', async () => {
    const view = await render(
      <ThemeProvider>
        <Box
          padding="sm"
          paddingHorizontal="lg"
          paddingVertical="xs"
          margin="md"
          marginHorizontal="xl"
          marginVertical="2xl"
          width="100%"
          maxWidth={400}
          flex={1}
          alignItems="center"
          justifyContent="center"
          testID="configured-box"
        >
          <Divider color="#123456" thickness={2} />
          <Divider />
          <SectionHeader
            title="Actions"
            action={<Text>Action</Text>}
            titleStyle={{ textDecorationLine: 'underline' }}
          />
          <Stack direction="column" wrap="wrap" testID="nested-stack" />
        </Box>
      </ThemeProvider>,
    );

    expect(view.getByTestId('configured-box')).toBeTruthy();
    expect(view.getByText('Actions')).toBeTruthy();
  });

  it('supports keyboard-safe scrolling and safe-area padding', async () => {
    const view = await render(
      <ThemeProvider>
        <ScreenContainer scroll keyboardAvoiding safeArea padding="md" testID="safe-screen">
          <Text>Safe content</Text>
        </ScreenContainer>
      </ThemeProvider>,
    );

    expect(view.getByTestId('safe-screen')).toBeTruthy();
  });

  it('supports default layout branches and header-only composition', async () => {
    const view = await render(
      <ThemeProvider>
        <Box testID="plain-box">
          <Stack testID="plain-stack" />
          <Divider testID="plain-divider" />
          <SectionHeader title="Header only" />
        </Box>
      </ThemeProvider>,
    );

    expect(view.getByTestId('plain-box')).toBeTruthy();
    expect(view.getByTestId('plain-stack')).toBeTruthy();
  });
});
