import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { FormItem, useFormPending } from './Forms';
import { Text } from './Text';

export interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
  helpText?: string;
  error?: string;
  disabled?: boolean;
  pending?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Checkbox({
  label,
  checked,
  onChange,
  required = false,
  helpText,
  error,
  disabled = false,
  pending = false,
  style,
  testID,
}: CheckboxProps) {
  const theme = useTheme();
  const formPending = useFormPending();
  const isDisabled = disabled || pending || formPending;

  return (
    <FormItem
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      style={style}
      testID={testID ? `${testID}-item` : undefined}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityState={{ checked, disabled: isDisabled }}
        accessibilityHint={
          [required ? 'Required.' : undefined, helpText, error].filter(Boolean).join(' ') ||
          undefined
        }
        disabled={isDisabled}
        onPress={() => onChange(!checked)}
        testID={testID}
        style={{
          alignItems: 'center',
          flexDirection: 'row',
          gap: theme.spacing.sm,
          minHeight: theme.touchTargets.minimum,
          width: '100%',
        }}
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            alignItems: 'center',
            backgroundColor: checked ? theme.colors.primary : theme.colors.surface,
            borderColor: error ? theme.colors.error : theme.colors.border,
            borderRadius: theme.radii.small,
            borderWidth: 2,
            height: 24,
            justifyContent: 'center',
            width: 24,
          }}
        >
          {checked ? (
            <Text tone="inverse" accessible={false}>
              ✓
            </Text>
          ) : null}
        </View>
        <Text style={{ flexShrink: 1 }}>{label}</Text>
      </Pressable>
    </FormItem>
  );
}

export interface CheckboxGroupOption {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  label: string;
  options: readonly CheckboxGroupOption[];
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  required?: boolean;
  helpText?: string;
  error?: string;
  disabled?: boolean;
  pending?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function CheckboxGroup({
  label,
  options,
  value,
  onValueChange,
  required = false,
  helpText,
  error,
  disabled = false,
  pending = false,
  style,
  testID,
}: CheckboxGroupProps) {
  const theme = useTheme();
  const formPending = useFormPending();
  const isDisabled = disabled || pending || formPending;

  const toggleOption = (option: CheckboxGroupOption) => {
    if (isDisabled || option.disabled) return;
    const checked = value.includes(option.id);
    const nextValue = checked ? value.filter((id) => id !== option.id) : [...value, option.id];
    onValueChange(nextValue);
  };

  return (
    <FormItem
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      style={style}
      testID={testID}
    >
      <View accessibilityRole="list" style={{ gap: theme.spacing.xs, width: '100%' }}>
        {options.map((option) => {
          const checked = value.includes(option.id);
          const optionDisabled = isDisabled || Boolean(option.disabled);
          return (
            <Pressable
              key={option.id}
              accessibilityRole="checkbox"
              accessibilityLabel={option.label}
              accessibilityState={{ checked, disabled: optionDisabled }}
              disabled={optionDisabled}
              onPress={() => toggleOption(option)}
              testID={testID ? `${testID}-option-${option.id}` : undefined}
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                gap: theme.spacing.sm,
                minHeight: theme.touchTargets.minimum,
                width: '100%',
              }}
            >
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{
                  alignItems: 'center',
                  backgroundColor: checked ? theme.colors.primary : theme.colors.surface,
                  borderColor: error ? theme.colors.error : theme.colors.border,
                  borderRadius: theme.radii.small,
                  borderWidth: 2,
                  height: 24,
                  justifyContent: 'center',
                  width: 24,
                }}
              >
                {checked ? (
                  <Text tone="inverse" accessible={false}>
                    ✓
                  </Text>
                ) : null}
              </View>
              <Text style={{ flexShrink: 1 }}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </FormItem>
  );
}

export interface ValidationSummaryItem {
  id: string;
  label: string;
  message: string;
}

export interface ValidationSummaryProps {
  title?: string;
  items: readonly ValidationSummaryItem[];
  onItemPress?: (id: string) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ValidationSummary({
  title = 'Please correct the following:',
  items,
  onItemPress,
  style,
  testID,
}: ValidationSummaryProps) {
  const theme = useTheme();

  if (items.length === 0) return null;

  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      testID={testID}
      style={[
        {
          borderColor: theme.colors.error,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          gap: theme.spacing.sm,
          padding: theme.spacing.md,
          width: '100%',
        },
        style,
      ]}
    >
      <Text variant="bodyLarge" style={{ fontWeight: '700' }}>
        {title}
      </Text>
      {items.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={`${item.label}: ${item.message}`}
          onPress={() => onItemPress?.(item.id)}
          testID={testID ? `${testID}-item-${item.id}` : undefined}
          style={{ justifyContent: 'center', minHeight: 48 }}
        >
          <Text tone="error">
            {item.label}: {item.message}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
