import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * StatPill — one compact fact about a row: an icon and a few words in a pill.
 *
 * WHY PILLS AND NOT SENTENCES
 * A row that reads "2 appliances · 4 visits · last visit Nov 12, 2026" as one grey
 * line has to be parsed from the start every time. The same facts as pills are
 * pre-chunked: the eye lands on a shape, and each pill carries its own icon so the
 * number is legible even when the row is scanned fast — which is the field-service
 * case, where the apps technicians rate highest (Jobber, Housecall Pro) are the
 * ones that put the identifying facts on the row so nobody has to open it to know
 * where they are going or what they are looking at.
 *
 * Kept deliberately quiet: muted surface, secondary-colour text, 11px. A pill
 * competes with the row title if it is any louder, and a list where every row
 * shouts is the "competing visual information" technicians report as clutter.
 *
 * This was a private component inside the administrator's Service history screen.
 * It is shared now because the technician's log-a-visit flow needs the identical
 * row vocabulary — two screens inventing two pill styles is how a design drifts.
 */
export default function StatPill({ icon, text, testID }) {
  if (!text) return null;
  return (
    <View style={styles.pill} testID={testID}>
      {icon ? <Ionicons name={icon} size={13} color={Colors.textSecondary} /> : null}
      <Text style={styles.text} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  text: { ...Typography.caption, color: Colors.textSecondary, fontSize: 11 },
});
