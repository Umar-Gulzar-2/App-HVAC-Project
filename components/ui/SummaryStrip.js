import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../constants/theme';

/**
 * SummaryStrip — key numbers in one clean row, directly on the background
 * (no card, no border — space and hairlines do the separation).
 * Each stat is tappable to its list.
 * items: [{ value, label, onPress, testID }]
 */
export default function SummaryStrip({ items, testID }) {
  return (
    <View style={styles.strip} testID={testID || 'summary-strip'}>
      {items.map((item, i) => (
        <Pressable
          key={item.label}
          testID={item.testID}
          onPress={item.onPress}
          accessibilityRole="button"
          style={[styles.stat, i > 0 ? styles.divider : null]}
        >
          <Text style={styles.value}>{item.value}</Text>
          <Text style={styles.label} numberOfLines={1}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  stat: { flex: 1, alignItems: 'center', paddingHorizontal: Spacing.sm },
  divider: { borderLeftWidth: 1, borderLeftColor: Colors.border },
  value: { ...Typography.stat, fontSize: 26, lineHeight: 30, color: Colors.textPrimary },
  label: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
});
