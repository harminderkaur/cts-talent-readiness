import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type DimensionValue,
  type StyleProp,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

type Spacing = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface BoxProps extends ViewProps {
  children?: ReactNode;
  testID?: string;
  padding?: Spacing;
  paddingHorizontal?: Spacing;
  paddingVertical?: Spacing;
  margin?: Spacing;
  marginHorizontal?: Spacing;
  marginVertical?: Spacing;
  width?: DimensionValue;
  maxWidth?: DimensionValue;
  flex?: number;
  alignItems?: ViewStyle['alignItems'];
  justifyContent?: ViewStyle['justifyContent'];
  style?: StyleProp<ViewStyle>;
}

export function Box({
  padding,
  paddingHorizontal,
  paddingVertical,
  margin,
  marginHorizontal,
  marginVertical,
  width,
  maxWidth,
  flex,
  alignItems,
  justifyContent,
  style,
  ...props
}: BoxProps) {
  const theme = useTheme();
  const spacing = (name?: Spacing) => (name ? theme.spacing[name] : undefined);

  return (
    <View
      style={[
        {
          padding: spacing(padding),
          paddingHorizontal: spacing(paddingHorizontal),
          paddingVertical: spacing(paddingVertical),
          margin: spacing(margin),
          marginHorizontal: spacing(marginHorizontal),
          marginVertical: spacing(marginVertical),
          width,
          maxWidth,
          flex,
          alignItems,
          justifyContent,
        },
        style,
      ]}
      {...props}
    />
  );
}

export interface StackProps extends BoxProps {
  direction?: 'row' | 'column';
  gap?: Spacing;
  wrap?: 'wrap' | 'nowrap';
}

export function Stack({ direction = 'column', gap, wrap = 'nowrap', style, ...props }: StackProps) {
  const theme = useTheme();
  return (
    <Box
      {...props}
      style={[
        { flexDirection: direction, gap: gap ? theme.spacing[gap] : undefined, flexWrap: wrap },
        style,
      ]}
    />
  );
}

export interface DividerProps extends ViewProps {
  inset?: Spacing;
  color?: string;
  thickness?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Divider({ inset, color, thickness = 1, style, ...props }: DividerProps) {
  const theme = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        {
          height: thickness,
          backgroundColor: color ?? theme.colors.border,
          marginHorizontal: inset ? theme.spacing[inset] : 0,
        },
        style,
      ]}
      {...props}
    />
  );
}

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

export function SectionHeader({ title, subtitle, action, style, titleStyle }: SectionHeaderProps) {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      style={[{ width: '100%', marginBottom: theme.spacing.sm }, style]}
    >
      <Box flex={1} paddingHorizontal="xs">
        <Text accessibilityRole="header" variant="heading" style={[{ flexShrink: 1 }, titleStyle]}>
          {title}
        </Text>
        {subtitle ? (
          <Text tone="muted" variant="caption" style={{ marginTop: theme.spacing.xs }}>
            {subtitle}
          </Text>
        ) : null}
      </Box>
      {action ? <Box>{action}</Box> : null}
    </Stack>
  );
}

export interface Insets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface ScreenContainerProps extends ViewProps {
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  safeArea?: boolean;
  insets?: Insets;
  padding?: Spacing;
  contentContainerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
  scroll = true,
  keyboardAvoiding = true,
  safeArea = true,
  insets,
  padding = 'lg',
  style,
  contentContainerStyle,
  children,
  ...props
}: ScreenContainerProps) {
  const theme = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const contentInsets = insets
    ? {
        paddingTop: insets.top,
        paddingRight: insets.right,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
      }
    : safeArea
      ? {
          paddingTop: safeAreaInsets.top + theme.spacing[padding],
          paddingRight: safeAreaInsets.right + theme.spacing[padding],
          paddingBottom: safeAreaInsets.bottom + theme.spacing[padding],
          paddingLeft: safeAreaInsets.left + theme.spacing[padding],
        }
      : { padding: theme.spacing[padding] };

  const content = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[
        {
          flexGrow: 1,
          maxWidth: theme.contentWidth,
          width: '100%',
          alignSelf: 'center',
        },
        contentInsets,
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      {...props}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        {
          flex: 1,
          width: '100%',
          maxWidth: theme.contentWidth,
          alignSelf: 'center',
        },
        contentInsets,
        contentContainerStyle,
      ]}
      {...props}
    >
      {children}
    </View>
  );

  const keyboardContent = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <View style={[{ flex: 1, backgroundColor: theme.colors.pageBackground }, style]}>
      {keyboardContent}
    </View>
  );
}
