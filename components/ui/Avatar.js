import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Typography } from '../../constants/theme';
import { formatInitials } from '../../utils/format';

/**
 * Avatar — initials circle.
 *
 * Variants: primary (navy, administrator), accent (teal, technician),
 * muted (deactivated account — the row dims, the identity stays readable).
 */
export default function Avatar({ name, size = 44, variant = 'primary', testID }) {
  const bg =
    variant === 'accent'
      ? Colors.accent
      : variant === 'muted'
        ? Colors.surfaceMuted
        : Colors.primary;
  const fg = variant === 'muted' ? Colors.textTertiary : Colors.textInverse;
  return (
    <View
      testID={testID}
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
        variant === 'muted' ? styles.mutedRing : null,
      ]}
    >
      <Text style={[styles.text, { fontSize: size * 0.38, color: fg }]}>{formatInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  text: { ...Typography.bodyStrong, color: Colors.textInverse },
  /**
   * A muted avatar sits on an almost-white row, so it needs an edge — without
   * one the circle reads as a smudge rather than a shape.
   *
   * This key was referenced for a whole revision before it was ever defined.
   * React Native ignores `undefined` inside a style array instead of throwing,
   * so the border silently never rendered and no test noticed. The guard test
   * in components.test.js exists because of that.
   */
  mutedRing: { borderWidth: 1, borderColor: Colors.border },
});
