import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors, Radius, Spacing } from '../../constants/theme';

/**
 * SkeletonList — shimmer-style placeholders matching final card geometry.
 * Used while list data loads so the layout does not jump (zero CLS).
 */
export default function SkeletonList({ count = 3, testID }) {
  return (
    <View testID={testID || 'skeleton-list'}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.row}>
          <View style={styles.lineWide} />
          <View style={styles.lineNarrow} />
          <View style={styles.lineMid} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  lineWide: { height: 16, width: '70%', borderRadius: 8, backgroundColor: Colors.surfaceMuted },
  lineNarrow: { height: 13, width: '90%', borderRadius: 7, backgroundColor: Colors.surfaceMuted },
  lineMid: { height: 13, width: '45%', borderRadius: 7, backgroundColor: Colors.surfaceMuted },
});
