import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * FilterChips — a row of status filters that carry their own counts.
 *
 * The counts describe the whole set, not the current view, so they must stay
 * put while the user switches chips and only narrow with a search. A chip that
 * relabels itself when tapped stops being a fact and becomes a mirror.
 *
 * Shared by the Projects, AC Models and Technician Accounts screens so all
 * three filter the same way and read as one product.
 *
 * filters: [{ value, label }]  ·  counts: { [value]: number }
 * testID:  `${testID}-${value}` for the chip, `${testID}-${value}-count` for
 *          its number.
 */
export default function FilterChips({ filters, value, counts, onChange, testID = 'filter' }) {
  return (
    <View style={styles.row}>
      {filters.map((filter) => {
        const selected = value === filter.value;
        const count = counts?.[filter.value];
        return (
          <Pressable
            key={filter.value}
            testID={`${testID}-${filter.value}`}
            onPress={() => onChange(filter.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={
              count === undefined ? filter.label : `${filter.label}, ${count}`
            }
            style={({ pressed }) => [
              styles.chip,
              selected ? styles.chipActive : null,
              pressed ? styles.pressed : null,
            ]}
          >
            <Text style={[styles.label, selected ? styles.labelActive : null]}>
              {filter.label}
            </Text>
            {count === undefined ? null : (
              <Text
                style={[styles.count, selected ? styles.labelActive : null]}
                testID={`${testID}-${filter.value}-count`}
              >
                {count}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xxl },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pressed: { opacity: 0.85 },
  label: { ...Typography.captionStrong, color: Colors.textSecondary, fontSize: 12 },
  count: { ...Typography.captionStrong, color: Colors.textTertiary, fontSize: 12 },
  labelActive: { color: Colors.textInverse },
});
