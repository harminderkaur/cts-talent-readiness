import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type StepTimelineState = 'completed' | 'current' | 'future';

export interface StepTimelineItem {
  id: string;
  label: string;
  state: StepTimelineState;
  description?: string;
  disabled?: boolean;
}

export interface StepTimelineProps {
  items: readonly StepTimelineItem[];
  onItemPress?: (id: string) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function StepTimeline({ items, onItemPress, style, testID }: StepTimelineProps) {
  const theme = useTheme();

  return (
    <View testID={testID} style={[{ gap: theme.spacing.sm, width: '100%' }, style]}>
      {items.map((item, index) => {
        const isDisabled = item.disabled || item.state === 'future';
        const markerColor =
          item.state === 'completed'
            ? theme.colors.success
            : item.state === 'current'
              ? theme.colors.primary
              : theme.colors.pageBackground;
        const markerText =
          item.state === 'completed'
            ? '✓'
            : item.state === 'current'
              ? String(index + 1)
              : String(index + 1);

        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${item.label}, ${item.state}`}
            accessibilityState={{
              disabled: isDisabled,
              selected: item.state === 'current',
            }}
            disabled={isDisabled}
            onPress={() => onItemPress?.(item.id)}
            testID={testID ? `${testID}-item-${item.id}` : undefined}
            style={{
              alignItems: 'flex-start',
              flexDirection: 'row',
              gap: theme.spacing.sm,
              minHeight: theme.touchTargets.minimum,
              opacity: isDisabled ? 0.55 : 1,
              width: '100%',
            }}
          >
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{
                alignItems: 'center',
                backgroundColor: markerColor,
                borderColor: item.state === 'future' ? theme.colors.border : markerColor,
                borderRadius: 999,
                borderWidth: 1,
                height: 32,
                justifyContent: 'center',
                marginTop: 2,
                width: 32,
              }}
            >
              <Text
                accessible={false}
                tone={item.state === 'future' ? 'muted' : 'inverse'}
                style={{ fontWeight: '700' }}
              >
                {markerText}
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 0, paddingVertical: 2 }}>
              <Text style={{ fontWeight: '700' }}>{item.label}</Text>
              {item.description ? (
                <Text tone="muted" variant="caption" style={{ marginTop: theme.spacing.xs }}>
                  {item.description}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export interface BottomTabItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  badgeLabel?: string;
}

export interface BottomTabsProps {
  items: readonly BottomTabItem[];
  selectedKey: string;
  onSelect: (key: string) => void;
  safeArea?: boolean;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function BottomTabs({
  items,
  selectedKey,
  onSelect,
  safeArea = true,
  bottomInset,
  style,
  testID,
}: BottomTabsProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const resolvedBottomInset = bottomInset ?? (safeArea ? insets.bottom : 0);
  const tabWidth = `${100 / Math.max(items.length, 1)}%`;

  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      style={[
        {
          alignItems: 'stretch',
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          flexDirection: 'row',
          paddingBottom: resolvedBottomInset,
          width: '100%',
        },
        style,
      ]}
    >
      {items.map((item) => {
        const selected = item.key === selectedKey;
        const disabled = item.disabled;

        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.badgeLabel ? `${item.label}, ${item.badgeLabel}` : item.label}
            accessibilityState={{ disabled: disabled, selected }}
            disabled={disabled}
            onPress={() => onSelect(item.key)}
            testID={testID ? `${testID}-tab-${item.key}` : undefined}
            style={{
              alignItems: 'center',
              flexDirection: 'column',
              justifyContent: 'center',
              minHeight: 64,
              opacity: disabled ? 0.55 : 1,
              paddingHorizontal: theme.spacing.xs,
              paddingVertical: theme.spacing.sm,
              width: tabWidth,
            }}
          >
            {item.icon ? (
              <View
                accessible={false}
                importantForAccessibility="no"
                style={{ alignItems: 'center', height: 24, justifyContent: 'center' }}
              >
                {item.icon}
              </View>
            ) : null}
            <Text
              accessible={false}
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                color: selected ? theme.colors.primary : theme.colors.textMuted,
                fontSize: theme.typography.caption,
                fontWeight: selected ? '700' : '500',
                marginTop: item.icon ? theme.spacing.xs : 0,
                maxWidth: '100%',
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
