import React, { useState } from 'react';
import {
  Image,
  Pressable,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/useTheme';
import { FormItem, useFormPending } from './Forms';
import { Text } from './Text';

export interface FilePickerFieldProps {
  label: string;
  onPick: () => void;
  required?: boolean;
  helpText?: string;
  error?: string;
  pending?: boolean;
  disabled?: boolean;
  buttonLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function FilePickerField({
  label,
  onPick,
  required = false,
  helpText,
  error,
  pending = false,
  disabled = false,
  buttonLabel = 'Choose file',
  style,
  testID,
}: FilePickerFieldProps) {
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
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
        accessibilityHint={error ? `Error: ${error}` : helpText}
        accessibilityState={{ disabled: isDisabled, busy: pending }}
        disabled={isDisabled}
        onPress={onPick}
        testID={testID}
        style={{
          alignItems: 'center',
          backgroundColor: isDisabled ? theme.colors.pageBackground : theme.colors.surface,
          borderColor: error ? theme.colors.error : theme.colors.border,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          justifyContent: 'center',
          minHeight: theme.touchTargets.minimum,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          width: '100%',
        }}
      >
        <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
          {pending ? 'Choosing file...' : buttonLabel}
        </Text>
      </Pressable>
    </FormItem>
  );
}

export type FileRowStatus = 'selected' | 'error' | 'pending';

export interface FileRowProps {
  name: string;
  status?: FileRowStatus;
  detail?: string;
  onView?: () => void;
  onReplace?: () => void;
  onRemove?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function FileRow({
  name,
  status = 'selected',
  detail,
  onView,
  onReplace,
  onRemove,
  disabled = false,
  style,
  testID,
}: FileRowProps) {
  const theme = useTheme();
  const statusText = status === 'error' ? 'Error' : status === 'pending' ? 'Pending' : 'Selected';

  const action = (label: string, callback?: () => void) =>
    callback ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={callback}
        testID={testID ? `${testID}-${label.toLowerCase()}` : undefined}
        style={{
          justifyContent: 'center',
          minHeight: theme.touchTargets.minimum,
          minWidth: theme.touchTargets.minimum,
          paddingHorizontal: theme.spacing.sm,
        }}
      >
        <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>{label}</Text>
      </Pressable>
    ) : null;

  return (
    <View
      testID={testID}
      style={[
        {
          borderColor: status === 'error' ? theme.colors.error : theme.colors.border,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          padding: theme.spacing.md,
          width: '100%',
        },
        style,
      ]}
    >
      <Text style={{ flexShrink: 1, fontWeight: '700' }}>{name}</Text>
      <Text
        accessibilityRole={status === 'error' ? 'alert' : 'text'}
        tone={status === 'error' ? 'error' : 'muted'}
        style={{ marginTop: theme.spacing.xs }}
      >
        {statusText}
        {detail ? ` — ${detail}` : ''}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          marginTop: theme.spacing.xs,
        }}
      >
        {action('View', onView)}
        {action('Replace', onReplace)}
        {action('Remove', onRemove)}
      </View>
    </View>
  );
}

export interface ImagePreviewProps {
  label: string;
  source?: ImageSourcePropType;
  fallbackLabel?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ImagePreview({
  label,
  source,
  fallbackLabel,
  size = 160,
  style,
  testID,
}: ImagePreviewProps) {
  const theme = useTheme();
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      testID={testID}
      style={[
        {
          alignItems: 'center',
          backgroundColor: theme.colors.pageBackground,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.medium,
          borderWidth: 1,
          height: size,
          justifyContent: 'center',
          overflow: 'hidden',
          width: size,
        },
        style,
      ]}
    >
      {source && !imageFailed ? (
        <Image
          accessible={false}
          source={source}
          onError={() => setImageFailed(true)}
          testID={testID ? `${testID}-image` : undefined}
          style={{ height: '100%', width: '100%' }}
        />
      ) : (
        <Text accessible={false} tone="muted" style={{ fontWeight: '700' }}>
          {fallbackLabel ?? 'Preview unavailable'}
        </Text>
      )}
    </View>
  );
}
