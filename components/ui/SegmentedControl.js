import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * SegmentedControl — switch between two sister views inside one screen.
 *
 * WHY THIS AND NOT STACKED SECTIONS
 * The catalog holds two collections: commercial projects and AC models. Stacked
 * in one scroll, the second list sat below the fold and effectively did not
 * exist until you scrolled — the owner reported exactly that. Splitting them
 * into two bottom tabs was tried and rejected: a bottom bar is for the handful
 * of places you go constantly, and a reference catalog does not deserve two of
 * its four slots.
 *
 * A segmented control is the pattern left, and it is the right one:
 *   • Apple's HIG prescribes a segmented button for "closely related but
 *     mutually exclusive" choices, and specifically for navigating between
 *     SISTER VIEWS inside a screen — which is what projects and models are.
 *   • Material 3 ships SegmentedButton for the same job on Android, so this is
 *     not an iOS-only idiom.
 *   • It is a LOCAL switch, visually lighter than the bottom tab bar, so it
 *     cannot be mistaken for a second level of navigation.
 *   • Guidance for stacked/accordion sections is that they suit a reader who
 *     needs every section at once — a comparison or a spec sheet. Nobody
 *     compares a site to an equipment model, so nothing is lost by showing one
 *     at a time.
 *
 * The two views must be formatted alike or the switch feels broken, so both
 * render the same ListRow anatomy under the same search bar and the same status
 * chips. Only the collection changes.
 *
 * Segments carry EQUAL visual weight — flex:1, identical type, centred. Neither
 * collection is the default or the important one, and implying a hierarchy
 * between genuinely equivalent options is the classic misuse of this control.
 */
export default function SegmentedControl({ segments, value, onChange, testID }) {
  return (
    <View style={styles.track} testID={testID}>
      {segments.map((seg) => {
        const active = seg.value === value;
        return (
          <Pressable
            key={seg.value}
            onPress={() => onChange(seg.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={seg.label}
            style={({ pressed }) => [
              styles.segment,
              active ? styles.segmentActive : null,
              pressed && !active ? styles.segmentPressed : null,
            ]}
            testID={`${testID}-${seg.value}`}
          >
            <Text style={[styles.label, active ? styles.labelActive : null]} numberOfLines={1}>
              {seg.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // A tonal track with a raised white pill on the active half — deliberately
  // unlike FilterChips, which are outline pills. Two different kinds of control
  // on one screen should not look identical.
  track: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    padding: 3,
    gap: 3,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
  },
  segmentActive: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentPressed: { opacity: 0.7 },
  label: { ...Typography.captionStrong, color: Colors.textSecondary, fontSize: 13 },
  labelActive: { color: Colors.primary, fontWeight: '700' },
});
