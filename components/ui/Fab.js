import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows, Spacing, Typography } from '../../constants/theme';

/**
 * Fab — extended floating action button for a screen's ONE primary create
 * action (Material 3). Bottom-right, thumb-reachable, labelled.
 *
 * Extended rather than a bare icon circle: the label removes any guesswork
 * about what gets created, which matters on screens that manage more than one
 * kind of thing. Only use a FAB when the screen has a single create action —
 * with two or more, put an Add button on each section instead.
 */
export default function Fab({ label, icon = 'add', onPress, testID }) {
  return (
    <Pressable
      testID={testID || 'fab'}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.fab, pressed ? styles.pressed : null]}
    >
      <Ionicons name={icon} size={20} color={Colors.textInverse} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Spacing.xxl,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    borderRadius: 999,
    paddingHorizontal: Spacing.xl,
    minHeight: 52,
    gap: Spacing.sm,
    ...Shadows.fab,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },
  label: { ...Typography.buttonSmall, color: Colors.textInverse, fontWeight: '700' },
});
