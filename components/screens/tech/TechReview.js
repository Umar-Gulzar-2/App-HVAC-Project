import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import { useData } from '../../../context/DataContext';
import AppHeader from '../../layout/AppHeader';
import Badge from '../../ui/Badge';
import EmptyState from '../../ui/EmptyState';

/**
 * Technician Review — the open attention cases, as an inbox.
 *
 * ONE CARD PER CASE, AND NOTHING REPEATED
 * The old rows stamped every case twice with what the header already says —
 * a "Needs Admin Review" badge on the right and a "View only" caption on the
 * left — then stacked four separate text blocks: title, unit and site, a
 * reason paragraph, and a footer line. Four blocks and two stamps per row is
 * how a two-item queue reads as clutter.
 *
 * The card now carries exactly the facts one case owns, in the order the
 * world's best inboxes (Mail, GitHub's review queue) put them:
 *   • a PRIORITY badge and who raised it and when, on one line — the cue that
 *     decides reading order;
 *   • the TITLE, allowed to wrap, because a case name is a sentence;
 *   • the REASON in full — the "why" is the entire point of a case, and a
 *     truncated why is a case nobody can act on;
 *   • a hairline, then WHERE: the appliance and the site, one caption.
 * Uniform row height is a rule for LISTS of peers; an inbox of cards sizes each
 * card to its content, which is why the reason can be two lines here and one
 * line on the feed without either screen feeling broken.
 *
 * VIEW-ONLY, SAID ONCE
 * A technician reads these cases; an administrator resolves them. That rule is
 * stated once in the header subtitle instead of stamped on every card, and no
 * card offers a control that would pretend otherwise.
 *
 * A CARD OPENS THE APPLIANCE IT IS ABOUT
 * The context for a case is the machine's history, so the card pushes the
 * appliance — the same promise the chevron makes everywhere else in the app.
 * A case whose appliance has left the register keeps its card but drops the
 * chevron and the tap: records outlive units, and a disclosure indicator on a
 * row that goes nowhere is a broken promise.
 */

// Priority is the reading-order cue, so it gets the colour: red for urgent,
// amber for medium, grey for low. An unknown priority degrades to neutral
// rather than inventing a severity.
const PRIORITY_TONE = { high: 'danger', medium: 'warning', low: 'neutral' };

export default function TechReview() {
  const router = useRouter();
  const { cases, units } = useData();
  const openCases = cases.filter((c) => c.status === 'open');

  const unitByAssignedId = new Map();
  units.forEach((u) => unitByAssignedId.set(u.unitId, u));

  const openCase = (c) => {
    const unit = unitByAssignedId.get(c.unitId);
    if (unit) router.push(`/unit/${unit.id}`);
  };

  return (
    <View style={styles.flex} testID="tech-review">
      <FlatList
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <AppHeader
            greeting="Review"
            name="Open cases"
            subtitle={`${openCases.length} awaiting an admin decision · view-only for technicians`}
          />
        }
        data={openCases}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const unit = unitByAssignedId.get(item.unitId);
          return (
            <Pressable
              onPress={unit ? () => openCase(item) : undefined}
              accessibilityRole={unit ? 'button' : undefined}
              accessibilityLabel={`${item.priority} priority case: ${item.title}, ${item.unitId} at ${item.projectName}`}
              style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
              testID={`case-${item.id}`}
            >
              <View style={styles.cardTop}>
                <Badge
                  label={`${item.priority.charAt(0).toUpperCase()}${item.priority.slice(1)} priority`}
                  tone={PRIORITY_TONE[item.priority] || 'neutral'}
                />
                <Text style={styles.cardWhen} numberOfLines={1}>
                  {item.technician} · {item.created}
                </Text>
              </View>

              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardReason}>{item.reason}</Text>

              <View style={styles.cardDivider} />
              <View style={styles.cardFoot}>
                <Ionicons name="snow-outline" size={14} color={Colors.textTertiary} />
                <Text style={styles.cardWhere} numberOfLines={1}>
                  {item.unitId} · {item.projectName}
                </Text>
                {unit ? (
                  <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
                ) : null}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="checkmark-circle-outline"
            title="Nothing needs review"
            message="When a record needs an admin decision, it will appear here."
            testID="review-empty"
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.xl, paddingBottom: Spacing.xxxxl },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  pressed: { backgroundColor: Colors.surfaceMuted },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardWhen: { ...Typography.caption, color: Colors.textTertiary, flexShrink: 1 },
  cardTitle: { ...Typography.bodyStrong, color: Colors.textPrimary, marginBottom: 4 },
  cardReason: { ...Typography.bodySmall, color: Colors.textSecondary, lineHeight: 20 },
  cardDivider: { height: 1, backgroundColor: Colors.border, marginTop: Spacing.md, marginBottom: Spacing.sm },
  cardFoot: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardWhere: { ...Typography.caption, color: Colors.textTertiary, flex: 1 },
});
