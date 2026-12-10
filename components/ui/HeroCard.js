import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Radius, Spacing } from '../../constants/theme';
import { Gradients } from '../../constants/theme';

/**
 * HeroCard — gradient hero panel (2026 premium pattern).
 * tone: navy (default) | teal | navyTeal
 */
export default function HeroCard({ children, tone = 'navy', style, testID }) {
  return (
    <LinearGradient
      testID={testID}
      colors={Gradients[tone] || Gradients.navy}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    padding: Spacing.xxl,
    marginBottom: Spacing.lg,
  },
});
