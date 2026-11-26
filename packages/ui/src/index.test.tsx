import React from 'react';
import { render } from '@testing-library/react-native';

jest.mock('react-native-safe-area-context', () => {
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

import {
  Box,
  Divider,
  Icon,
  ScreenContainer,
  SectionHeader,
  Stack,
  Text,
  ThemeProvider,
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
