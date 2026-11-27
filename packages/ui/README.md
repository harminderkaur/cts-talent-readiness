# UI package

The UI package contains reusable React Native theme and layout primitives. It does not contain authentication, API calls or employee-specific business rules.

## Theme and typography

```tsx
import { ThemeProvider, Text, Icon } from '@cts/ui';

<ThemeProvider theme={{ colors: { primary: '#7770d8' } }}>
  <Text variant="heading" accessibilityRole="header">
    Account details
  </Text>
  <Icon glyph="✓" label="Complete" />
</ThemeProvider>;
```

`ThemeProvider` accepts partial theme overrides. Unspecified values come from `lightTheme`. `Text` accepts `variant`, `tone`, normal React Native `TextProps`, and font scaling remains enabled by default. `Icon` accepts a `glyph` and optional `label`; omit the label only for decorative icons.

## Layout

```tsx
import { ScreenContainer, SectionHeader, Stack, Divider } from '@cts/ui';

<ScreenContainer scroll keyboardAvoiding safeArea>
  <SectionHeader title="Skills" subtitle="Your experience" />
  <Divider />
  <Stack gap="lg">{/* caller-owned content */}</Stack>
</ScreenContainer>;
```

`Box`, `Stack`, `Divider`, `SectionHeader` and `ScreenContainer` accept caller style and spacing props. `ScreenContainer` owns safe-area and keyboard composition explicitly: set `safeArea={false}` or pass `insets` when an enclosing screen already owns those values. `insets` are explicit numeric overrides and prevent duplicate safe-area wrapping.

## Actions

```tsx
import { Button, IconButton, Link } from '@cts/ui';

<Button label="Continue" onPress={handleContinue} fullWidth minimumHeight={54} />
<IconButton glyph="⋯" label="More actions" onPress={openMenu} />
<Link
  label="Open resource"
  href="https://example.com/resource"
  external
  onPress={(href) => openDestination(href)}
/>;
```

`Button` supports primary, secondary and text variants; loading disables repeated presses while keeping the label and exposing busy state. `IconButton` requires an accessible label. Both enforce at least the theme's 48px target; callers can request a taller target for layouts such as 54px login actions. `Link` only presents a labelled link and calls the supplied callback with `href`; it does not open URLs or impose destination/authentication rules. Labels wrap rather than being clipped.

## Forms

```tsx
import { Form, TextField, TextArea, ReadOnlyField, Button } from '@cts/ui';

<Form pending={isSaving}>
  <TextField
    ref={nameRef}
    label="Display name"
    value={name}
    onChangeText={setName}
    required
    helpText="Enter a value."
    error={nameError}
  />
  <TextArea
    label="Description"
    value={description}
    onChangeText={setDescription}
  />
  <ReadOnlyField label="Reference" value={reference} />
  <Button label="Save" onPress={save} loading={isSaving} />
</Form>;
```

`TextField` and `TextArea` are controlled: their caller supplies `value`, `onChangeText`, validation and focus policy. Labels remain visible, required/help/error metadata is rendered, and the field's accessible hint includes that metadata. Their refs expose `focus()` and `blur()` methods so a caller can focus its first invalid field without the UI package owning validation. `Form pending` disables editable descendants without clearing values. `ReadOnlyField` presents a visible value and has no edit callback. `FormItem` is available for caller-built controls.

The mobile gallery includes three required controlled values and caller-owned `trim()` validation. Blur or submit displays the whitespace-only error; submit focuses the first invalid input. This is demonstration validation, not a domain rule supplied by the UI package.

## Search, selection and dates

```tsx
import { DateField, PhoneField, SearchField, Select } from '@cts/ui';

<PhoneField label="Phone" value={phone} onChangeText={setPhone} />
<SearchField
  label="Search skills"
  value={query}
  onChangeText={setQuery}
  pending={isSearching}
  noResults={!isSearching && results.length === 0}
/>
<Select
  label="Expertise"
  options={options}
  value={selectedId}
  onValueChange={setSelectedId}
  searchValue={optionQuery}
  onSearchChange={setOptionQuery}
/>
<DateField
  label="Last used"
  value={date}
  onChangeText={setDate}
  minDate="2020-01-01"
  maxDate="2030-12-31"
/>;
```

`PhoneField` defaults to the platform phone-pad keyboard hint but keeps formatting and validation with its caller. `SearchField` is controlled; its clear action emits an empty value and optionally calls `onClear`. Pending state is accessible and suppresses no-results feedback. `Select` filters labels case-insensitively, preserves selected identity by `id` if a label changes, and supports option interaction plus ArrowUp/ArrowDown/Enter where the platform delivers those key events. The caller owns options, selected ID, and query; disabled options cannot be selected.

Each select option has a stable `id` and a user-facing `label`. `DateField` accepts an empty string or a date-only `YYYY-MM-DD` value and never converts it through a timestamp. The default `isoDateAdapter` validates Gregorian calendar dates, checks optional inclusive min/max bounds, and displays an inline error; callers can supply a `DateAdapter` for another date contract. Future-date policy and any domain-specific date validation remain with the caller. This is a text field with a numeric/punctuation keyboard hint, not a native calendar picker.

## Checkboxes and validation summaries

```tsx
import { Checkbox, CheckboxGroup, ValidationSummary } from '@cts/ui';

<Checkbox
  label="Skip optional document"
  checked={skipDocument}
  onChange={setSkipDocument}
  helpText="The caller owns the rule."
/>

<CheckboxGroup
  label="Independent applications"
  options={[
    { id: 'application-a', label: 'Application A' },
    { id: 'application-b', label: 'Application B' },
  ]}
  value={selectedApplications}
  onValueChange={setSelectedApplications}
/>

<ValidationSummary
  title="Please correct the following"
  items={errors}
  onItemPress={(fieldId) => focusField(fieldId)}
/>;
```

`Checkbox` and `CheckboxGroup` are controlled. Option identity comes from stable `id` values while displayed labels remain caller-supplied. The UI package never decides whether a selection, role or application is required. Disabled, pending and form-pending states prevent changes and are exposed through accessibility state.

`ValidationSummary` renders text for every item and an optional caller-supplied press callback. Each item uses `id`, `label` and `message`; the caller determines validation rules and can map `id` to a linked field and focus it. The summary is announced as an alert/live region and remains understandable without relying on colour.

## Header and avatar

```tsx
import { AppHeader, Avatar, IconButton } from '@cts/ui';

<AppHeader
  title="Talent readiness"
  subtitle="Account overview"
  leading={<Avatar label="Profile: Alex Example" initials="AE" />}
  trailing={
    <IconButton
      glyph="⋯"
      label="Open menu"
      onPress={openMenu}
    />
  }
/>

<Avatar
  label="Profile: Alex Example"
  imageSource={{ uri: profileImageUri }}
  initials="AE"
  size={48}
/>
```

`AppHeader` provides title/subtitle text and leading/trailing composition slots. It owns only the top safe-area contract: by default it adds the platform top inset plus standard spacing, or callers may set `safeArea={false}` or provide an explicit `topInset`. It does not own drawers, navigation, logout or account policy.

`Avatar` is circular and accessible. When `imageSource` loads, it presents the image; an image failure automatically renders the supplied initials, with `?` as a final fallback. The caller supplies the accessible label and account image data. Long header titles remain in the shrinking title area rather than overlapping supplied controls.

## Cards, badges and inline alerts

```tsx
import { Card, StatusBadge, InlineAlert, Button } from '@cts/ui';

<Card
  header={<Text variant="heading">Evidence</Text>}
  actions={<Button label="Review" onPress={review} />}
>
  <Text>Caller-owned evidence content.</Text>
  <StatusBadge label="Approved" tone="success" />
</Card>

<InlineAlert
  title="Review required"
  message="The caller supplies the policy and consequence."
  severity="warning"
  actionLabel="Open details"
  onAction={openDetails}
/>;
```

`Card` composes optional `header`, `children` and `actions` regions; it does not interpret or truncate evidence content. `StatusBadge` accepts a text label and a neutral, success, warning or error tone. It never maps an external model or domain status into display text.

`InlineAlert` accepts a title, optional message, severity and optional action callback. Error alerts use assertive live-region semantics, while success/info/warning alerts use polite semantics. Alerts remain in the document without forcing focus; supplied actions remain optional and do not invent application behavior.

## Progress indicators and labels

```tsx
import { ProgressBar, ProgressLabel, normalizeProgress } from '@cts/ui';

<ProgressBar current={25} max={100} label="Approved progress" />

<ProgressLabel
  label="Profile completion"
  current={25}
  max={100}
  pendingValue={75}
  proposedLabel="Requested"
/>

const approved = normalizeProgress(25, 100);
```

`ProgressBar` exposes normalized approved numeric progress through `accessibilityValue` and renders no animation. `ProgressLabel` prints the approved value and, when supplied, a separate proposed/pending value. `pendingValue` is descriptive text only; it never changes or replaces the approved bar value.

Invalid-number policy is deterministic: a non-finite or non-positive `max` becomes `100`; a non-finite `current` becomes `0`; finite values are clamped between `0` and `max`. Values at `0` or `100` render exactly at their boundaries. Callers own which values are approved, requested or completed and must supply the label text.

## Timeline and bottom tabs

```tsx
import { StepTimeline, BottomTabs } from '@cts/ui';

<StepTimeline
  items={[
    { id: 'account', label: 'Account', state: 'completed' },
    { id: 'profile', label: 'Profile', state: 'current' },
    { id: 'review', label: 'Review', state: 'future' },
  ]}
  onItemPress={(id) => setTimelineSelection(id)}
/>

<BottomTabs
  items={[
    { key: 'profile', label: 'Profile' },
    { key: 'applications', label: 'Applications', badgeLabel: '2 new' },
  ]}
  selectedKey={selectedTab}
  onSelect={setSelectedTab}
/>;
```

`StepTimeline` receives explicit completed/current/future state and optional descriptions. Future and explicitly disabled items are not selectable. The current item is announced as selected. Press callbacks are supplied by the caller; the UI package does not navigate or own onboarding policy.

`BottomTabs` receives only the granted items, selected key and selection callback. One, two or three supplied items divide the available width equally and reserved empty tabs are never created. Unavailable items can be disabled through `disabled`; badges are text supplied by the caller. The component optionally accounts for safe-area bottom inset, but does not decide routes or application roles.

## Mobile table and overlays

`DataTable` is generic: columns supply `key`, `header`, `width` and a row cell renderer, while `rowKey` must identify each row stably. It uses horizontal scrolling and optional text scrolling hints. It does not know skill or approval DTOs.

`SideDrawer`, `Dialog` and `BottomSheet` are controlled overlays. `visible` is caller-owned, close callbacks handle back/backdrop/close actions, and hidden content is not rendered. `SideDrawer` uses an explicit top offset rather than a fixed header height and defaults to 60% width. Motion and opaque-fallback options are presentation policies; application actions and routes remain injected.

## File presentation

`FilePickerField` invokes a supplied picker callback; it does not open a native picker or persist files. `FileRow` presents injected name/status/detail metadata and optional view/replace/remove callbacks. `ImagePreview` presents an image source or accessible fallback after loading failure. Cancellation, upload, permissions and binary storage remain outside the UI package.

## Loading, empty, error and toast states

```tsx
import { LoadingState, EmptyState, ErrorState, Toast } from '@cts/ui';

<LoadingState label="Loading supplied data" />
<EmptyState title="No items" message="The app supplies recovery." actionLabel="Add" onAction={add} />
<ErrorState title="Could not load" message="Retry the caller-owned action." onRetry={retry} />
<Toast visible title="Saved" severity="success" onClose={closeToast} />;
```

`LoadingState` announces an accessible progress label. `EmptyState` presents supplied title/message/action, and `ErrorState` presents supplied failure text plus an optional retry callback. `Toast` is controlled by `visible` and can present action and close callbacks. It uses the caller's safe-area inset and never owns timeout, persistence or domain policy.

Run the UI release gate with `npm run release:check --workspace=@cts/ui`. It typechecks, runs coverage and verifies the packed tarball contains source and public README content without `node_modules` or coverage output. The mobile gallery is the local route for visual and device review.
