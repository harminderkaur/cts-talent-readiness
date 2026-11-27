import React from 'react';
import { View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export interface NormalizedProgress {
  current: number;
  max: number;
  percentage: number;
}

export function normalizeProgress(current: number, max: number): NormalizedProgress {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeCurrent = Number.isFinite(current) ? current : 0;
  const clampedCurrent = Math.min(safeMax, Math.max(0, safeCurrent));
  return {
    current: clampedCurrent,
    max: safeMax,
    percentage: (clampedCurrent / safeMax) * 100,
  };
}

export interface ProgressBarProps {
  current: number;
  max: number;
  label?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ProgressBar({ current, max, label, height = 10, style, testID }: ProgressBarProps) {
  const theme = useTheme();
  const progress = normalizeProgress(current, max);
  const accessibleText = label ?? `${progress.percentage.toFixed(0)}%`;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? 'Progress'}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: progress.percentage,
        text: accessibleText,
      }}
      testID={testID}
      style={[
        {
          backgroundColor: theme.colors.pageBackground,
          borderColor: theme.colors.border,
          borderRadius: 999,
          borderWidth: 1,
          height: Math.max(height, 8),
          overflow: 'hidden',
          width: '100%',
        },
        style,
      ]}
    >
      <View
        testID={testID ? `${testID}-fill` : undefined}
        style={{
          backgroundColor: theme.colors.primary,
          borderRadius: 999,
          height: '100%',
          width: `${progress.percentage}%`,
        }}
      />
    </View>
  );
}

export interface ProgressLabelProps {
  current: number;
  max: number;
  label: string;
  pendingValue?: number;
  proposedLabel?: string;
  completedLabel?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export function ProgressLabel({
  current,
  max,
  label,
  pendingValue,
  proposedLabel,
  completedLabel,
  style,
  labelStyle,
  testID,
}: ProgressLabelProps) {
  const progress = normalizeProgress(current, max);
  const approvedText =
    progress.percentage === 100
      ? (completedLabel ?? 'Completed')
      : `${progress.current}/${progress.max} approved`;
  let proposedText: string | undefined;

  if (pendingValue !== undefined) {
    const proposed = normalizeProgress(pendingValue, max);
    proposedText = `${proposedLabel ?? 'Requested'} ${proposed.percentage.toFixed(0)}%`;
  }

  return (
    <View testID={testID} style={[{ gap: 4, width: '100%' }, style]}>
      <Text style={labelStyle}>{label}</Text>
      <Text tone="muted" testID={testID ? `${testID}-approved` : undefined}>
        {approvedText}
      </Text>
      {proposedText ? (
        <Text tone="muted" testID={testID ? `${testID}-requested` : undefined}>
          {proposedText}
        </Text>
      ) : null}
    </View>
  );
}
