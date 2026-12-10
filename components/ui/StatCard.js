import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../constants/theme';

/**
 * StatCard — dashboard metric (max 3–4 per screen on mobile, per dashboard UX).
 * Tappable when onPress is provided (navigates to the full list).
 */
export default function StatCard({ label, value, sublabel, accent = false, onPress, testID }) {
  const content = (
    <>
      <Text style={[styles.value, accent ? styles.valueAccent : null]}>{value}</Text>
      <Text style={[styles.label, accent ? styles.labelAccent : null]}>{label}</Text>
      {sublabel ? (
        <Text style={[styles.sublabel, accent ? styles.sublabelAccent : null]}>{sublabel}</Text>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.card,
          accent ? styles.cardAccent : null,
          pressed ? styles.pressed : null,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View testID={testID} style={[styles.card, accent ? styles.cardAccent : null]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.sm,
    minWidth: 140,
  },
  cardAccent: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pressed: { opacity: 0.92 },
  value: { ...Typography.stat, color: Colors.textPrimary },
  valueAccent: { color: Colors.textInverse },
  label: { ...Typography.captionStrong, color: Colors.textSecondary, marginTop: Spacing.xs },
  labelAccent: { color: Colors.textInverseSecondary },
  sublabel: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  sublabelAccent: { color: Colors.textInverseSecondary },
});
