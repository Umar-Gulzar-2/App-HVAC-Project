import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * ActionChip — horizontal quick-action chip (icon + label, 56px target).
 * Soft filled background, no border. Used in a horizontally scrolling
 * row under the summary.
 */
export default function ActionChip({ icon, label, onPress, testID }) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.chip, pressed ? styles.pressed : null]}
    >
      <Ionicons name={icon} size={20} color={Colors.accentDark} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    minHeight: 56,
    marginRight: Spacing.sm,
  },
  pressed: { opacity: 0.85, backgroundColor: Colors.accentLight },
  label: { ...Typography.buttonSmall, color: Colors.textPrimary },
});
