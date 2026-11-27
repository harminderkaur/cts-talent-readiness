import React, {
  createContext,
  forwardRef,
  useContext,
  useId,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from 'react';
import {
  TextInput as NativeTextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps as NativeTextInputProps,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

interface FormContextValue {
  pending: boolean;
}

const FormContext = createContext<FormContextValue>({ pending: false });

export function useFormPending() {
  return useContext(FormContext).pending;
}

export interface FormProps extends ViewProps {
  pending?: boolean;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Form({ pending = false, children, style, testID, ...props }: FormProps) {
  const theme = useTheme();

  return (
    <FormContext.Provider value={{ pending }}>
      <View {...props} testID={testID} style={[{ gap: theme.spacing.lg, width: '100%' }, style]}>
        {children}
      </View>
    </FormContext.Provider>
  );
}

export interface FormItemProps extends ViewProps {
  label: string;
  required?: boolean;
  helpText?: string;
  error?: string;
  children: ReactNode;
  labelStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
  nativeID?: string;
  testID?: string;
}

function createFieldId(id: string) {
  return `cts-field-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

export function FormItem({
  label,
  required = false,
  helpText,
  error,
  children,
  labelStyle,
  style,
  nativeID,
  testID,
  ...props
}: FormItemProps) {
  const theme = useTheme();
  const generatedId = createFieldId(useId());
  const fieldId = nativeID ?? generatedId;

  return (
    <View {...props} testID={testID} style={[{ gap: theme.spacing.xs, width: '100%' }, style]}>
      <Text
        nativeID={`${fieldId}-label`}
        style={[{ color: theme.colors.text, fontWeight: '600' }, labelStyle]}
      >
        {label}
        {required ? <Text style={{ color: theme.colors.error }}> *</Text> : null}
      </Text>
      {children}
      {helpText ? (
        <Text nativeID={`${fieldId}-help`} tone="muted" variant="caption">
          {helpText}
        </Text>
      ) : null}
      {error ? (
        <Text
          nativeID={`${fieldId}-error`}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          tone="error"
        >
          Error: {error}
        </Text>
      ) : null}
    </View>
  );
}

interface FieldPresentationProps {
  label: string;
  required?: boolean;
  helpText?: string;
  error?: string;
  editable?: boolean;
  disabled?: boolean;
  pending?: boolean;
  minimumHeight?: number;
  labelStyle?: StyleProp<TextStyle>;
  fieldStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  trailing?: ReactNode;
  accessibilityHint?: string;
}

export interface TextFieldProps
  extends
    Omit<
      NativeTextInputProps,
      | 'accessibilityHint'
      | 'accessibilityLabel'
      | 'accessibilityLabelledBy'
      | 'editable'
      | 'multiline'
      | 'nativeID'
      | 'onChangeText'
      | 'value'
    >,
    FieldPresentationProps {
  value: string;
  onChangeText: (value: string) => void;
  editable?: boolean;
  disabled?: boolean;
  pending?: boolean;
  multiline?: boolean;
  accessibilityLabel?: string;
  accessibilityState?: NativeTextInputProps['accessibilityState'];
}

export interface TextFieldHandle {
  focus(): void;
  blur(): void;
}

function fieldHint(
  accessibilityHint: string | undefined,
  required: boolean,
  helpText: string | undefined,
  error: string | undefined,
) {
  const details = [
    accessibilityHint,
    required ? 'Required.' : undefined,
    helpText ? `Help: ${helpText}` : undefined,
    error ? `Error: ${error}` : undefined,
  ].filter(Boolean);

  return details.length > 0 ? details.join(' ') : undefined;
}

export const TextField = forwardRef<TextFieldHandle, TextFieldProps>(function TextField(
  {
    label,
    value,
    onChangeText,
    required = false,
    helpText,
    error,
    editable = true,
    disabled = false,
    pending = false,
    minimumHeight,
    labelStyle,
    fieldStyle,
    containerStyle,
    trailing,
    accessibilityHint,
    accessibilityLabel,
    accessibilityState,
    testID,
    ...props
  },
  ref,
) {
  const theme = useTheme();
  const form = useContext(FormContext);
  const inputRef = useRef<TextInputInstance | null>(null);
  const fieldId = createFieldId(useId());
  const isPending = pending || form.pending;
  const isEditable = editable && !disabled && !isPending;
  const hint = fieldHint(accessibilityHint, required, helpText, error);
  useImperativeHandle(
    ref,
    () => ({
      focus: () => NativeTextInput.State.focusTextInput(inputRef.current ?? undefined),
      blur: () => NativeTextInput.State.blurTextInput(inputRef.current ?? undefined),
    }),
    [],
  );

  const input = (
    <NativeTextInput
      {...props}
      ref={inputRef}
      nativeID={`${fieldId}-input`}
      testID={testID}
      value={value}
      onChangeText={onChangeText}
      editable={isEditable}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityLabelledBy={`${fieldId}-label`}
      accessibilityHint={hint}
      accessibilityState={{
        ...accessibilityState,
        disabled: !isEditable,
        busy: isPending || accessibilityState?.busy,
      }}
      style={[
        {
          backgroundColor: isEditable ? theme.colors.surface : theme.colors.pageBackground,
          borderColor: error ? theme.colors.error : theme.colors.border,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          color: theme.colors.text,
          flex: trailing ? 1 : undefined,
          fontSize: theme.typography.body,
          minHeight: theme.touchTargets.minimum,
          minWidth: 0,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          textAlignVertical: 'center',
        },
        fieldStyle,
        {
          minHeight: Math.max(
            minimumHeight ?? theme.touchTargets.minimum,
            theme.touchTargets.minimum,
          ),
        },
      ]}
    />
  );

  return (
    <FormItem
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      labelStyle={labelStyle}
      style={containerStyle}
      nativeID={fieldId}
    >
      {trailing ? (
        <View
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            gap: theme.spacing.sm,
            width: '100%',
          }}
        >
          {input}
          {trailing}
        </View>
      ) : (
        input
      )}
    </FormItem>
  );
});

export interface ReadOnlyFieldProps extends Pick<
  FieldPresentationProps,
  'label' | 'required' | 'helpText' | 'error' | 'labelStyle' | 'containerStyle'
> {
  value: string;
  testID?: string;
  valueStyle?: StyleProp<TextStyle>;
}

export function ReadOnlyField({
  label,
  value,
  required = false,
  helpText,
  error,
  labelStyle,
  containerStyle,
  valueStyle,
  testID,
}: ReadOnlyFieldProps) {
  const theme = useTheme();
  return (
    <FormItem
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      labelStyle={labelStyle}
      style={containerStyle}
      nativeID={createFieldId(useId())}
      testID={testID}
    >
      <View
        accessible
        accessibilityLabel={`${label}: ${value}`}
        style={{
          backgroundColor: theme.colors.pageBackground,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          justifyContent: 'center',
          minHeight: theme.touchTargets.minimum,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        }}
      >
        <Text accessible={false} style={valueStyle}>
          {value}
        </Text>
      </View>
    </FormItem>
  );
}

export interface TextAreaProps extends Omit<TextFieldProps, 'multiline'> {
  numberOfLines?: number;
}

export const TextArea = forwardRef<TextFieldHandle, TextAreaProps>(function TextArea(
  { numberOfLines = 4, minimumHeight, fieldStyle, ...props },
  ref,
) {
  const theme = useTheme();
  const defaultMinimumHeight = Math.max(
    numberOfLines * theme.typography.body + theme.spacing.lg,
    96,
  );

  return (
    <TextField
      {...props}
      ref={ref}
      multiline
      numberOfLines={numberOfLines}
      minimumHeight={minimumHeight ?? defaultMinimumHeight}
      fieldStyle={[{ textAlignVertical: 'top' }, fieldStyle]}
    />
  );
});
