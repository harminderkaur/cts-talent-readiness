import React from 'react';
import { Text as NativeText, type TextProps, type TextStyle } from 'react-native';

export interface IconProps extends TextProps {
  glyph: string;
  label?: string;
  size?: number;
  testID?: string;
  style?: TextStyle | TextStyle[];
}

export function Icon({ glyph, label, size = 24, style, ...props }: IconProps) {
  const isLabelled = Boolean(label);

  return (
    <NativeText
      accessible={isLabelled}
      accessibilityLabel={label}
      accessibilityRole={isLabelled ? 'image' : undefined}
      importantForAccessibility={isLabelled ? 'yes' : 'no'}
      allowFontScaling
      style={[{ fontSize: size, textAlign: 'center' }, style]}
      {...props}
    >
      {glyph}
    </NativeText>
  );
}
