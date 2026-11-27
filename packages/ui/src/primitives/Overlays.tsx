import React, { type ReactNode } from 'react';
import {
  Modal,
  Pressable,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export interface SideDrawerProps {
  visible: boolean;
  onClose: () => void;
  children?: ReactNode;
  header?: ReactNode;
  topOffset?: number;
  widthFraction?: number;
  closeOnBackdrop?: boolean;
  motionType?: 'slide' | 'none';
  opaqueFallback?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SideDrawer({
  visible,
  onClose,
  children,
  header,
  topOffset = 0,
  widthFraction = 0.6,
  closeOnBackdrop = true,
  motionType = 'slide',
  opaqueFallback = false,
  style,
  testID,
}: SideDrawerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.max(1, Math.min(width, width * widthFraction));

  return (
    <Modal
      visible={visible}
      transparent
      animationType={motionType === 'slide' ? 'slide' : 'none'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        testID={testID}
        accessibilityViewIsModal
        style={{
          bottom: 0,
          left: 0,
          position: 'absolute',
          right: 0,
          top: topOffset,
        }}
      >
        {closeOnBackdrop ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close overlay"
            onPress={onClose}
            testID={testID ? `${testID}-backdrop` : undefined}
            style={{
              backgroundColor: opaqueFallback ? theme.colors.navy : 'rgba(8, 5, 65, 0.45)',
              bottom: 0,
              left: 0,
              position: 'absolute',
              right: drawerWidth,
              top: 0,
            }}
          />
        ) : null}
        <View
          accessibilityRole="menu"
          style={[
            {
              backgroundColor: opaqueFallback ? theme.colors.surface : theme.colors.surface,
              bottom: 0,
              paddingBottom: insets.bottom,
              paddingHorizontal: theme.spacing.md,
              paddingTop: theme.spacing.md,
              position: 'absolute',
              right: 0,
              top: 0,
              width: drawerWidth,
            },
            style,
          ]}
        >
          {header ? <View style={{ marginBottom: theme.spacing.sm }}>{header}</View> : null}
          <View style={{ flex: 1 }}>{children}</View>
        </View>
      </View>
    </Modal>
  );
}

export interface DialogProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children?: ReactNode;
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  motionType?: 'fade' | 'none';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Dialog({
  visible,
  title,
  onClose,
  children,
  closeLabel = 'Close',
  closeOnBackdrop = true,
  motionType = 'fade',
  style,
  testID,
}: DialogProps) {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={motionType === 'fade' ? 'fade' : 'none'}
      onRequestClose={onClose}
    >
      <View
        accessibilityViewIsModal
        style={{
          alignItems: 'center',
          backgroundColor: 'rgba(8, 5, 65, 0.45)',
          flex: 1,
          justifyContent: 'center',
          padding: theme.spacing.lg,
        }}
      >
        {closeOnBackdrop ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss dialog backdrop"
            onPress={onClose}
            style={{
              bottom: 0,
              left: 0,
              position: 'absolute',
              right: 0,
              top: 0,
            }}
          />
        ) : null}
        <View
          accessibilityRole="alert"
          testID={testID}
          style={[
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii.medium,
              gap: theme.spacing.md,
              maxWidth: 480,
              padding: theme.spacing.lg,
              width: '100%',
            },
            style,
          ]}
        >
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          {children}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            onPress={onClose}
            style={{
              alignItems: 'center',
              alignSelf: 'flex-end',
              justifyContent: 'center',
              minHeight: theme.touchTargets.minimum,
              paddingHorizontal: theme.spacing.md,
            }}
          >
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>{closeLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children?: ReactNode;
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  motionType?: 'slide' | 'none';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function BottomSheet({
  visible,
  title,
  onClose,
  children,
  closeLabel = 'Close',
  closeOnBackdrop = true,
  motionType = 'slide',
  style,
  testID,
}: BottomSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={motionType === 'slide' ? 'slide' : 'none'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View accessibilityViewIsModal style={{ flex: 1, justifyContent: 'flex-end' }}>
        {closeOnBackdrop ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss sheet backdrop"
            onPress={onClose}
            style={{
              backgroundColor: 'rgba(8, 5, 65, 0.45)',
              bottom: 0,
              left: 0,
              position: 'absolute',
              right: 0,
              top: 0,
            }}
          />
        ) : null}
        <View
          testID={testID}
          accessibilityRole="dialog"
          style={[
            {
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radii.medium,
              borderTopRightRadius: theme.radii.medium,
              gap: theme.spacing.md,
              paddingBottom: insets.bottom + theme.spacing.md,
              paddingHorizontal: theme.spacing.lg,
              paddingTop: theme.spacing.lg,
              width: '100%',
            },
            style,
          ]}
        >
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          {children}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            onPress={onClose}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: theme.touchTargets.minimum,
              width: '100%',
            }}
          >
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>{closeLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
