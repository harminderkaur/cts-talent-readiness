import React, { useState, type ReactNode } from 'react';
import {
  Image,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export interface AppHeaderProps {
  title: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  subtitle?: string;
  safeArea?: boolean;
  topInset?: number;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export function AppHeader({
  title,
  leading,
  trailing,
  subtitle,
  safeArea = true,
  topInset,
  style,
  titleStyle,
  testID,
}: AppHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const resolvedTopInset = topInset ?? (safeArea ? insets.top : 0);

  return (
    <View
      testID={testID}
      style={[
        {
          alignItems: 'center',
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
          borderBottomWidth: 1,
          flexDirection: 'row',
          paddingBottom: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
          paddingTop: resolvedTopInset + theme.spacing.sm,
          width: '100%',
        },
        style,
      ]}
    >
      {leading ? (
        <View style={{ flexShrink: 0, marginRight: theme.spacing.sm }}>{leading}</View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          accessibilityRole="header"
          variant="title"
          numberOfLines={2}
          ellipsizeMode="tail"
          style={[{ fontSize: theme.typography.heading, flexShrink: 1 }, titleStyle]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text tone="muted" variant="caption" numberOfLines={1} ellipsizeMode="tail">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ? (
        <View style={{ flexShrink: 0, marginLeft: theme.spacing.sm }}>{trailing}</View>
      ) : null}
    </View>
  );
}

export interface AvatarProps {
  label: string;
  initials?: string;
  imageSource?: ImageSourcePropType;
  size?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Avatar({ label, initials, imageSource, size = 48, style, testID }: AvatarProps) {
  const theme = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(imageSource) && !imageFailed;
  const fallback = initials?.trim() || '?';

  return (
    <View
      accessible
      accessibilityLabel={label}
      accessibilityRole="image"
      testID={testID}
      style={[
        {
          alignItems: 'center',
          backgroundColor: theme.colors.primary,
          borderRadius: size / 2,
          height: size,
          justifyContent: 'center',
          overflow: 'hidden',
          width: size,
        },
        style,
      ]}
    >
      {showImage ? (
        <Image
          accessible={false}
          source={imageSource}
          onError={() => setImageFailed(true)}
          testID={testID ? `${testID}-image` : undefined}
          style={{ height: '100%', width: '100%' }}
        />
      ) : (
        <Text
          accessible={false}
          tone="inverse"
          style={{ fontSize: Math.max(12, size * 0.32), fontWeight: '700' }}
        >
          {fallback}
        </Text>
      )}
    </View>
  );
}
