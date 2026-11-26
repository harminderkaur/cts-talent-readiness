import React, { type ReactNode } from 'react';
import {
  Text as NativeText,
  type TextProps as NativeTextProps,
  type StyleProp,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../theme/useTheme';

export type TextVariant = 'title' | 'heading' | 'bodyLarge' | 'body' | 'caption' | 'error';
export type TextTone = 'default' | 'muted' | 'error' | 'inverse';

export interface TextProps extends NativeTextProps {
  variant?: TextVariant;
  tone?: TextTone;
  children?: ReactNode;
  allowFontScaling?: boolean;
  testID?: string;
  accessibilityRole?: 'header' | 'text';
  style?: StyleProp<TextStyle>;
}

export function Text({
  variant = 'body',
  tone = 'default',
  allowFontScaling = true,
  style,
  ...props
}: TextProps) {
  const theme = useTheme();
  const fontSize =
    variant === 'error'
      ? theme.typography.body
      : theme.typography[
          variant === 'bodyLarge'
            ? 'bodyLarge'
            : (variant as 'title' | 'heading' | 'body' | 'caption')
        ];
  const toneColor =
    tone === 'muted'
      ? theme.colors.textMuted
      : tone === 'error'
        ? theme.colors.error
        : tone === 'inverse'
          ? theme.colors.primaryText
          : theme.colors.text;

  return (
    <NativeText
      allowFontScaling={allowFontScaling}
      style={[
        { color: toneColor, fontFamily: theme.typography.fontFamily.join(', '), fontSize },
        style,
      ]}
      {...props}
    />
  );
}
