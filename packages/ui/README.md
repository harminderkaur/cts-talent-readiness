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
