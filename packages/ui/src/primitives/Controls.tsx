import React, { forwardRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  View,
  type StyleProp,
  type TextInputProps as NativeTextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/useTheme';
import {
  FormItem,
  TextField,
  useFormPending,
  type TextFieldHandle,
  type TextFieldProps,
} from './Forms';
import { Icon } from './Icon';
import { Text } from './Text';
import { IconButton } from './Actions';

export type PhoneFieldProps = TextFieldProps;

export const PhoneField = forwardRef<TextFieldHandle, PhoneFieldProps>(function PhoneField(
  { keyboardType = 'phone-pad', ...props },
  ref,
) {
  return <TextField {...props} ref={ref} keyboardType={keyboardType} />;
});

export interface SearchFieldProps extends Omit<TextFieldProps, 'pending' | 'trailing'> {
  pending?: boolean;
  noResults?: boolean;
  noResultsText?: string;
  clearable?: boolean;
  clearAccessibilityLabel?: string;
  onClear?: () => void;
}

export const SearchField = forwardRef<TextFieldHandle, SearchFieldProps>(function SearchField(
  {
    value,
    onChangeText,
    pending = false,
    noResults = false,
    noResultsText = 'No results found.',
    clearable = true,
    clearAccessibilityLabel = 'Clear search',
    onClear,
    disabled = false,
    accessibilityState,
    ...props
  }: SearchFieldProps,
  ref,
) {
  const theme = useTheme();
  const formPending = useFormPending();
  const isDisabled = disabled || formPending;
  const clearValue = () => {
    onChangeText('');
    onClear?.();
  };
  const trailing = (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: theme.spacing.xs }}>
      {pending ? <ActivityIndicator accessible={false} testID="search-pending-indicator" /> : null}
      {clearable && value.length > 0 && !isDisabled ? (
        <IconButton
          glyph="×"
          label={clearAccessibilityLabel}
          onPress={clearValue}
          testID="search-clear"
        />
      ) : null}
    </View>
  );

  return (
    <View style={{ width: '100%' }}>
      <TextField
        {...props}
        value={value}
        onChangeText={onChangeText}
        ref={ref}
        accessibilityRole="search"
        accessibilityState={{ ...accessibilityState, busy: pending || accessibilityState?.busy }}
        disabled={isDisabled}
        trailing={trailing}
      />
      {noResults && !pending ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: theme.colors.textMuted, marginTop: theme.spacing.xs }}
        >
          {noResultsText}
        </Text>
      ) : null}
    </View>
  );
});

export interface SelectOption {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: string;
  options: readonly SelectOption[];
  value: string | null;
  onValueChange: (id: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  required?: boolean;
  helpText?: string;
  error?: string;
  disabled?: boolean;
  pending?: boolean;
  placeholder?: string;
  searchLabel?: string;
  noResultsText?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Select({
  label,
  options,
  value,
  onValueChange,
  searchValue,
  onSearchChange,
  required = false,
  helpText,
  error,
  disabled = false,
  pending = false,
  placeholder = 'Select an option',
  searchLabel = `Search ${label}`,
  noResultsText = 'No results found.',
  style,
  testID,
}: SelectProps) {
  const theme = useTheme();
  const formPending = useFormPending();
  const [open, setOpen] = useState(false);
  const [activeOptionId, setActiveOptionId] = useState<string | null>(null);
  const searchRef = useRef<TextFieldHandle | null>(null);
  const isDisabled = disabled || pending || formPending;
  const selectedOption = options.find((option) => option.id === value);
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchValue.trim().toLowerCase()),
  );
  const enabledOptions = filteredOptions.filter((option) => !option.disabled);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  const selectOption = (id: string) => {
    if (isDisabled) return;
    const option = enabledOptions.find((item) => item.id === id);
    if (!option) return;
    onValueChange(option.id);
    setActiveOptionId(option.id);
    setOpen(false);
  };

  const handleKeyPress: NonNullable<NativeTextInputProps['onKeyPress']> = (event) => {
    if (isDisabled || enabledOptions.length === 0) return;

    const currentIndex = enabledOptions.findIndex((option) => option.id === activeOptionId);
    const selectedIndex = enabledOptions.findIndex((option) => option.id === value);
    const startIndex = currentIndex >= 0 ? currentIndex : Math.max(selectedIndex, 0);

    if (event.nativeEvent.key === 'ArrowDown' || event.nativeEvent.key === 'ArrowUp') {
      const direction = event.nativeEvent.key === 'ArrowDown' ? 1 : -1;
      const nextIndex = (startIndex + direction + enabledOptions.length) % enabledOptions.length;
      setActiveOptionId(enabledOptions[nextIndex].id);
      setOpen(true);
      event.preventDefault();
    } else if (event.nativeEvent.key === 'Enter' && open) {
      const activeOption = enabledOptions.find((option) => option.id === activeOptionId);
      const fallbackOption = enabledOptions[startIndex];
      selectOption((activeOption ?? fallbackOption).id);
      event.preventDefault();
    }
  };

  const hint = [
    required ? 'Required.' : undefined,
    helpText ? `Help: ${helpText}` : undefined,
    error ? `Error: ${error}` : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <FormItem
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      style={style}
      nativeID={testID ? `${testID}-field` : undefined}
    >
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={`${label}, ${selectedOption?.label ?? 'no selection'}`}
        accessibilityHint={hint || undefined}
        accessibilityState={{
          disabled: isDisabled,
          expanded: open,
          selected: Boolean(selectedOption),
        }}
        disabled={isDisabled}
        onPress={() => setOpen((current) => !current)}
        testID={testID}
        style={{
          alignItems: 'center',
          backgroundColor: isDisabled ? theme.colors.pageBackground : theme.colors.surface,
          borderColor: error ? theme.colors.error : theme.colors.border,
          borderRadius: theme.radii.small,
          borderWidth: 1,
          flexDirection: 'row',
          justifyContent: 'space-between',
          minHeight: theme.touchTargets.minimum,
          paddingHorizontal: theme.spacing.md,
          width: '100%',
        }}
      >
        <Text style={{ flex: 1, flexShrink: 1 }}>{selectedOption?.label ?? placeholder}</Text>
        <Icon glyph={open ? '⌃' : '⌄'} />
      </Pressable>
      {open ? (
        <View
          accessibilityRole="list"
          style={{
            borderColor: theme.colors.border,
            borderRadius: theme.radii.small,
            borderWidth: 1,
            gap: theme.spacing.xs,
            padding: theme.spacing.sm,
          }}
        >
          <SearchField
            ref={searchRef}
            label={searchLabel}
            value={searchValue}
            onChangeText={onSearchChange}
            onKeyPress={handleKeyPress}
            pending={pending}
            disabled={isDisabled}
            noResults={filteredOptions.length === 0}
            noResultsText={noResultsText}
          />
          {filteredOptions.map((option) => {
            const isSelected = option.id === value;
            const isActive = option.id === activeOptionId;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{
                  disabled: isDisabled || option.disabled,
                  selected: isSelected,
                }}
                disabled={isDisabled || option.disabled}
                onPress={() => selectOption(option.id)}
                testID={testID ? `${testID}-option-${option.id}` : undefined}
                style={{
                  backgroundColor: isActive ? theme.colors.pageBackground : theme.colors.surface,
                  borderRadius: theme.radii.small,
                  justifyContent: 'center',
                  minHeight: theme.touchTargets.minimum,
                  opacity: option.disabled ? 0.55 : 1,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm,
                }}
              >
                <Text>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </FormItem>
  );
}

export interface DateAdapter {
  isValid(value: string): boolean;
  compare(left: string, right: string): number;
}

export const isoDateAdapter: DateAdapter = {
  isValid(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (year < 1 || month < 1 || month > 12) return false;

    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return day >= 1 && day <= daysInMonth[month - 1];
  },
  compare(left, right) {
    return left < right ? -1 : left > right ? 1 : 0;
  },
};

export interface DateFieldProps extends Omit<TextFieldProps, 'accessibilityLabel'> {
  minDate?: string;
  maxDate?: string;
  dateAdapter?: DateAdapter;
}

export const DateField = forwardRef<TextFieldHandle, DateFieldProps>(function DateField(
  {
    label,
    value,
    onChangeText,
    minDate,
    maxDate,
    dateAdapter = isoDateAdapter,
    error,
    accessibilityHint,
    placeholder,
    testID,
    ...props
  }: DateFieldProps,
  ref,
) {
  let dateError: string | undefined;

  if (value !== '' && !dateAdapter.isValid(value)) {
    dateError = 'Enter a valid date in YYYY-MM-DD format.';
  } else if (
    (minDate !== undefined && !dateAdapter.isValid(minDate)) ||
    (maxDate !== undefined && !dateAdapter.isValid(maxDate))
  ) {
    dateError = 'Date limits must use valid YYYY-MM-DD values.';
  } else if (minDate && maxDate && dateAdapter.compare(minDate, maxDate) > 0) {
    dateError = 'The minimum date must not be after the maximum date.';
  } else if (value && minDate && dateAdapter.compare(value, minDate) < 0) {
    dateError = `Date must be on or after ${minDate}.`;
  } else if (value && maxDate && dateAdapter.compare(value, maxDate) > 0) {
    dateError = `Date must be on or before ${maxDate}.`;
  }

  const limitHint = [
    minDate ? `Minimum: ${minDate}.` : undefined,
    maxDate ? `Maximum: ${maxDate}.` : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <TextField
      {...props}
      ref={ref}
      label={label}
      value={value}
      onChangeText={onChangeText}
      keyboardType="numbers-and-punctuation"
      placeholder={placeholder ?? 'YYYY-MM-DD'}
      accessibilityLabel={`${label}, selected date ${value || 'none'}`}
      accessibilityHint={[accessibilityHint, 'Use YYYY-MM-DD format.', limitHint]
        .filter(Boolean)
        .join(' ')}
      error={error ?? dateError}
      testID={testID}
    />
  );
});
