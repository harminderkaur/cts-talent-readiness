import React from 'react';
import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export interface LoadingStateProps {
  label?: string;
  size?: 'small' | 'large';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function LoadingState({
  label = 'Loading',
  size = 'large',
  style,
  testID,
}: LoadingStateProps) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityLiveRegion="polite"
      testID={testID}
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 120,
          padding: theme.spacing.lg,
          width: '100%',
        },
        style,
      ]}
    >
      <ActivityIndicator accessible={false} size={size} color={theme.colors.primary} />
      <Text tone="muted" style={{ marginTop: theme.spacing.sm }}>
        {label}
      </Text>
    </View>
  );
}

export interface EmptyStateProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  style,
  testID,
}: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="text"
      testID={testID}
      style={[
        {
          alignItems: 'center',
          borderColor: theme.colors.border,
          borderRadius: theme.radii.medium,
          borderWidth: 1,
          justifyContent: 'center',
          minHeight: 160,
          padding: theme.spacing.lg,
          width: '100%',
        },
        style,
      ]}
    >
      <Text variant="bodyLarge" style={{ fontWeight: '700', textAlign: 'center' }}>
        {title}
      </Text>
      {message ? (
        <Text tone="muted" style={{ marginTop: theme.spacing.xs, textAlign: 'center' }}>
          {message}
        </Text>
      ) : null}
      {actionLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{ disabled: !onAction }}
          disabled={!onAction}
          onPress={onAction}
          testID={testID ? `${testID}-action` : undefined}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: theme.touchTargets.minimum,
            marginTop: theme.spacing.md,
            paddingHorizontal: theme.spacing.md,
          }}
        >
          <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export interface ErrorStateProps {
  title: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ErrorState({
  title,
  message,
  retryLabel = 'Try again',
  onRetry,
  style,
  testID,
}: ErrorStateProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      testID={testID}
      style={[
        {
          alignItems: 'center',
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.error,
          borderRadius: theme.radii.medium,
          borderWidth: 1,
          justifyContent: 'center',
          minHeight: 160,
          padding: theme.spacing.lg,
          width: '100%',
        },
        style,
      ]}
    >
      <Text variant="bodyLarge" tone="error" style={{ fontWeight: '700', textAlign: 'center' }}>
        {title}
      </Text>
      {message ? (
        <Text style={{ marginTop: theme.spacing.xs, textAlign: 'center' }}>{message}</Text>
      ) : null}
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          onPress={onRetry}
          testID={testID ? `${testID}-retry` : undefined}
          style={{
            alignItems: 'center',
            backgroundColor: theme.colors.error,
            borderRadius: theme.radii.small,
            justifyContent: 'center',
            minHeight: theme.touchTargets.minimum,
            marginTop: theme.spacing.md,
            paddingHorizontal: theme.spacing.md,
          }}
        >
          <Text tone="inverse" style={{ fontWeight: '700' }}>
            {retryLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export type ToastSeverity = 'info' | 'success' | 'warning' | 'error';

export interface ToastProps {
  visible: boolean;
  title: string;
  message?: string;
  severity?: ToastSeverity;
  actionLabel?: string;
  onAction?: () => void;
  closeLabel?: string;
  onClose?: () => void;
  safeArea?: boolean;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Toast({
  visible,
  title,
  message,
  severity = 'info',
  actionLabel,
  onAction,
  closeLabel = 'Close',
  onClose,
  safeArea = true,
  bottomInset,
  style,
  testID,
}: ToastProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const resolvedBottomInset = bottomInset ?? (safeArea ? insets.bottom : 0);

  if (!visible) return null;

  const borderColor =
    severity === 'error'
      ? theme.colors.error
      : severity === 'warning'
        ? theme.colors.warning
        : severity === 'success'
          ? theme.colors.success
          : theme.colors.primary;

  return (
    <View
      accessible
      accessibilityRole={severity === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion={severity === 'error' ? 'assertive' : 'polite'}
      testID={testID}
      style={[
        {
          alignItems: 'flex-start',
          backgroundColor: theme.colors.navy,
          borderColor,
          borderRadius: theme.radii.medium,
          borderWidth: 1,
          bottom: theme.spacing.lg + resolvedBottomInset,
          flexDirection: 'row',
          left: theme.spacing.md,
          maxWidth: theme.contentWidth,
          padding: theme.spacing.md,
          position: 'absolute',
          right: theme.spacing.md,
        },
        style,
      ]}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text tone="inverse" style={{ fontWeight: '700' }}>
          {title}
        </Text>
        {message ? (
          <Text tone="inverse" variant="caption" style={{ marginTop: theme.spacing.xs }}>
            {message}
          </Text>
        ) : null}
      </View>
      {actionLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{ disabled: !onAction }}
          disabled={!onAction}
          onPress={onAction}
          testID={testID ? `${testID}-action` : undefined}
          style={{
            justifyContent: 'center',
            minHeight: theme.touchTargets.minimum,
            paddingHorizontal: theme.spacing.sm,
          }}
        >
          <Text tone="inverse" style={{ fontWeight: '700' }}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
      {onClose ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          onPress={onClose}
          testID={testID ? `${testID}-close` : undefined}
          style={{
            justifyContent: 'center',
            minHeight: theme.touchTargets.minimum,
            minWidth: theme.touchTargets.minimum,
          }}
        >
          <Text tone="inverse" style={{ fontWeight: '700', textAlign: 'center' }}>
            ×
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
