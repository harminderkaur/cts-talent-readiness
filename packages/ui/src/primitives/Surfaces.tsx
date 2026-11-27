import React, { type ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export interface CardProps {
  header?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Card({ header, children, actions, style, testID }: CardProps) {
  const theme = useTheme();

  return (
    <View
      testID={testID}
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.medium,
          borderWidth: 1,
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          width: '100%',
        },
        style,
      ]}
    >
      {header ? <View style={{ width: '100%' }}>{header}</View> : null}
      {children ? <View style={{ gap: theme.spacing.sm, width: '100%' }}>{children}</View> : null}
      {actions ? <View style={{ gap: theme.spacing.sm, width: '100%' }}>{actions}</View> : null}
    </View>
  );
}

export type StatusBadgeTone = 'neutral' | 'success' | 'warning' | 'error';

export interface StatusBadgeProps {
  label: string;
  tone?: StatusBadgeTone;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function StatusBadge({ label, tone = 'neutral', style, testID }: StatusBadgeProps) {
  const theme = useTheme();
  const colors = {
    neutral: { background: theme.colors.pageBackground, text: theme.colors.text },
    success: { background: theme.colors.success, text: theme.colors.navy },
    warning: { background: theme.colors.warning, text: theme.colors.navy },
    error: { background: theme.colors.error, text: theme.colors.primaryText },
  }[tone];

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={label}
      testID={testID}
      style={[
        {
          alignSelf: 'flex-start',
          backgroundColor: colors.background,
          borderColor: tone === 'neutral' ? theme.colors.border : colors.background,
          borderRadius: 999,
          borderWidth: 1,
          maxWidth: '100%',
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs,
        },
        style,
      ]}
    >
      <Text
        accessible={false}
        allowFontScaling
        numberOfLines={0}
        style={{ color: colors.text, fontSize: theme.typography.caption, fontWeight: '700' }}
      >
        {label}
      </Text>
    </View>
  );
}

export type InlineAlertSeverity = 'info' | 'success' | 'warning' | 'error';

export interface InlineAlertProps {
  title: string;
  message?: string;
  severity?: InlineAlertSeverity;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function InlineAlert({
  title,
  message,
  severity = 'info',
  actionLabel,
  onAction,
  style,
  testID,
}: InlineAlertProps) {
  const theme = useTheme();
  const color =
    severity === 'error'
      ? theme.colors.error
      : severity === 'warning'
        ? theme.colors.warning
        : severity === 'success'
          ? theme.colors.success
          : theme.colors.primary;
  const actionBackground =
    severity === 'warning' || severity === 'success' ? theme.colors.navy : color;

  return (
    <View
      accessibilityRole={severity === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion={severity === 'error' ? 'assertive' : 'polite'}
      testID={testID}
      style={[
        {
          borderColor: color,
          borderLeftWidth: 4,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          backgroundColor: theme.colors.surface,
          gap: theme.spacing.xs,
          padding: theme.spacing.md,
          width: '100%',
        },
        style,
      ]}
    >
      <Text variant="bodyLarge" style={{ fontWeight: '700' }}>
        {title}
      </Text>
      {message ? <Text>{message}</Text> : null}
      {actionLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          disabled={!onAction}
          onPress={onAction}
          testID={testID ? `${testID}-action` : undefined}
          style={{
            alignSelf: 'flex-start',
            backgroundColor: actionBackground,
            borderRadius: theme.radii.small,
            justifyContent: 'center',
            minHeight: theme.touchTargets.minimum,
            minWidth: theme.touchTargets.minimum,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
          }}
        >
          <Text
            accessible={false}
            style={{
              color:
                severity === 'warning' || severity === 'success'
                  ? theme.colors.primaryText
                  : theme.colors.primaryText,
              fontWeight: '700',
            }}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
