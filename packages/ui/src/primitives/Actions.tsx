import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  View,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/useTheme';
import { Icon } from './Icon';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'text';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'onPress' | 'style'> {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  minimumHeight?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  fullWidth = false,
  loading = false,
  disabled = false,
  minimumHeight,
  style,
  accessibilityLabel,
  accessibilityHint,
  testID,
  ...props
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const colors =
    variant === 'primary'
      ? {
          backgroundColor: theme.colors.primary,
          borderColor: theme.colors.primary,
          text: theme.colors.primaryText,
        }
      : variant === 'secondary'
        ? {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            text: theme.colors.text,
          }
        : {
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            text: theme.colors.primary,
          };

  const handlePress = (event: GestureResponderEvent) => {
    if (!isDisabled) onPress(event);
  };

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={handlePress}
      testID={testID}
      style={[
        {
          alignItems: 'center',
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          borderRadius: theme.radii.small,
          borderWidth: variant === 'text' ? 0 : 1,
          flexDirection: 'row',
          gap: theme.spacing.sm,
          justifyContent: 'center',
          minHeight: Math.max(
            minimumHeight ?? theme.touchTargets.minimum,
            theme.touchTargets.minimum,
          ),
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
          width: fullWidth ? '100%' : undefined,
          opacity: disabled && !loading ? 0.55 : 1,
        },
        style,
        {
          minHeight: Math.max(
            minimumHeight ?? theme.touchTargets.minimum,
            theme.touchTargets.minimum,
          ),
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator
          accessible={false}
          color={colors.text}
          size="small"
          testID={testID ? `${testID}-loading-indicator` : undefined}
        />
      ) : null}
      <Text
        style={{ color: colors.text, flexShrink: 1, textAlign: 'center' }}
        accessibilityLabel={accessibilityLabel ?? label}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export interface IconButtonProps extends Omit<PressableProps, 'children' | 'onPress' | 'style'> {
  glyph: string;
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  loading?: boolean;
  minimumSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function IconButton({
  glyph,
  label,
  onPress,
  disabled = false,
  loading = false,
  minimumSize,
  style,
  testID,
  ...props
}: IconButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const size = Math.max(minimumSize ?? theme.touchTargets.minimum, theme.touchTargets.minimum);

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={(event) => {
        if (!isDisabled) onPress(event);
      }}
      testID={testID}
      style={[
        {
          alignItems: 'center',
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          height: size,
          justifyContent: 'center',
          minHeight: size,
          minWidth: size,
          padding: theme.spacing.sm,
          width: size,
          opacity: disabled && !loading ? 0.55 : 1,
        },
        style,
        { minHeight: size, minWidth: size },
      ]}
    >
      {loading ? (
        <ActivityIndicator accessible={false} color={theme.colors.primary} size="small" />
      ) : (
        <Icon glyph={glyph} size={24} />
      )}
    </Pressable>
  );
}

export interface LinkProps {
  label: string;
  href: string;
  onPress: (href: string) => void;
  external?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Link({
  label,
  href,
  onPress,
  external = false,
  disabled = false,
  accessibilityHint,
  style,
  testID,
}: LinkProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityHint={
        accessibilityHint ?? (external ? 'Opens an external destination.' : undefined)
      }
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        if (!disabled) onPress(href);
      }}
      testID={testID}
      style={[
        {
          alignItems: 'center',
          alignSelf: 'flex-start',
          flexDirection: 'row',
          gap: theme.spacing.xs,
          justifyContent: 'center',
          minHeight: theme.touchTargets.minimum,
          minWidth: theme.touchTargets.minimum,
          opacity: disabled ? 0.55 : 1,
        },
        style,
        { minHeight: theme.touchTargets.minimum, minWidth: theme.touchTargets.minimum },
      ]}
    >
      <Text
        style={{
          color: theme.colors.primary,
          flexShrink: 1,
          textDecorationLine: 'underline',
        }}
      >
        {label}
      </Text>
      {external ? (
        <View accessible={false} importantForAccessibility="no">
          <Icon glyph="↗" size={16} />
        </View>
      ) : null}
    </Pressable>
  );
}
