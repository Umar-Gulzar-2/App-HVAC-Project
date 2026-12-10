import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * Button — production primary-action component.
 * Variants: primary (navy), accent (teal), secondary (outline), ghost, danger
 * Sizes: md (54px), sm (42px). Min touch target 48dp (Material 3).
 */
export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
  testID,
}) {
  const isDisabled = disabled || loading;
  const spinnerColor =
    variant === 'secondary' || variant === 'ghost' ? Colors.primary : Colors.textInverse;

  return (
    <Pressable
      testID={testID || `button-${title}`}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        styles[variant],
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <Text
          style={[
            size === 'sm' ? Typography.buttonSmall : Typography.button,
            styles[`text_${variant}`],
            textStyle,
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  md: { minHeight: 54, paddingVertical: 15 },
  sm: { minHeight: 42, paddingVertical: 10, paddingHorizontal: Spacing.lg },
  primary: { backgroundColor: Colors.primary },
  accent: { backgroundColor: Colors.accent },
  secondary: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
  },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: Colors.danger },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.45 },
  text_primary: { color: Colors.textInverse },
  text_accent: { color: Colors.textInverse },
  text_secondary: { color: Colors.primary },
  text_ghost: { color: Colors.accentDark },
  text_danger: { color: Colors.textInverse },
});
