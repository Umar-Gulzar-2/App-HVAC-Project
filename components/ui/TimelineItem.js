import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { INSTALL_RECORD_TYPE, refrigerantAddedClause } from '../../utils/report';
import Badge from './Badge';

/**
 * TimelineItem — one entry in an appliance's history, on a left rail (dot + line).
 * Chronological equipment history, newest first. Earlier records are
 * never overwritten (Proposal Feature 4).
 *
 * The entries are not all the same kind of thing, so they do not all look the
 * same: a commissioning entry carries a different badge tone from a repair, and
 * the "Refrigerant added" clause is dropped when the entry has no quantity —
 * printing "Refrigerant added: —" on the day a unit was installed states
 * nothing and reads like a missing value.
 */
export default function TimelineItem({ record, last = false, testID }) {
  const isInstall = record.type === INSTALL_RECORD_TYPE;
  const quantity = refrigerantAddedClause(record);
  return (
    <View style={styles.row} testID={testID}>
      <View style={styles.rail}>
        <View style={styles.dot} />
        {!last ? <View style={styles.line} /> : null}
      </View>
      <View style={styles.card}>
        <View style={styles.top}>
          <Text style={styles.type}>{record.type}</Text>
          <Text style={styles.date}>{record.date}</Text>
        </View>
        <Text style={styles.work}>{record.workPerformed}</Text>
        <Text style={styles.meta}>
          {record.technician}
          {quantity}
        </Text>
        {record.notes ? <Text style={styles.notes}>Note: {record.notes}</Text> : null}
        <View style={styles.badgeRow}>
          <Badge label={record.type} tone={isInstall ? 'info' : 'accent'} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  rail: { width: 24, alignItems: 'center' },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.accent,
    borderWidth: 2.5,
    borderColor: Colors.accentLight,
    marginTop: 18,
  },
  line: { flex: 1, width: 2, backgroundColor: Colors.border, marginTop: 4 },
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    marginLeft: Spacing.sm,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  type: { ...Typography.bodyStrong, color: Colors.primary },
  date: { ...Typography.caption, color: Colors.textTertiary },
  work: { ...Typography.bodySmall, color: Colors.textPrimary, lineHeight: 20, marginBottom: Spacing.sm },
  meta: { ...Typography.caption, color: Colors.textSecondary },
  notes: { ...Typography.caption, color: Colors.textSecondary, marginTop: Spacing.sm, lineHeight: 18 },
  badgeRow: { marginTop: Spacing.sm },
});
