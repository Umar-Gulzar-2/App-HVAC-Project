import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../constants/theme';

/**
 * LoadingState — spinner for short/unpredictable waits (form submits).
 * For list loads, prefer SkeletonList (matches final geometry, zero layout shift).
 */
export default function LoadingState({ message = 'Loading…', testID }) {
  return (
    <View style={styles.container} testID={testID || 'loading-state'}>
      <ActivityIndicator size="large" color={Colors.accent} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    gap: Spacing.md,
  },
  message: { ...Typography.bodySmall, color: Colors.textSecondary },
});
