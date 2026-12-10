import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';
import RowMenuButton from './RowMenuButton';

/**
 * ListRow / ListGroup — the LEDGER row: text-first, with a right-aligned column
 * of numbers and a kebab as a sibling control.
 *
 * WHERE THIS SHAPE APPLIES: LISTS OF PEOPLE
 * Material 3's avatar guidance is explicit that a circle represents a PERSON
 * and squares represent products and other content, so the app's one list of
 * people — the administrator's technician accounts — leads with the circular
 * avatar, then the name, one supporting line, an inline status badge, and the
 * kebab as a sibling control. People directories everywhere (Slack admin,
 * Google Workspace, GitHub's member list) read exactly like this.
 *
 *   • Row height stays constant WITHIN a list. Every row carries the same
 *     number of lines, because mixed heights break the scroll rhythm and
 *     measurably slow scanning; a badge renders inline with the title so it
 *     never adds a line.
 *   • These rows run at 68dp, against the 64–72px "comfortable" inbox density
 *     avatar rows elsewhere use.
 *
 * This component once carried a right-aligned column of workload numbers. It
 * was removed: those figures are produced by technicians in the field, and a
 * screen whose job is account CRUD is not where workload belongs. Things and
 * places use `DrillRow` with a square kind-tile instead.
 *
 * THE ROW AND ITS ⋯ BUTTON ARE SIBLINGS, NEVER NESTED — see `RowMenuButton`.
 */

/** Bordered, rounded container that holds a group of rows. */
export function ListGroup({ children, testID }) {
  return (
    <View style={styles.group} testID={testID}>
      {children}
    </View>
  );
}

/**
 * One ledger row.
 *
 * avatar    optional leading node — pass one for people, nothing for objects
 * title     primary text (16/600)
 * subtitle  secondary line (13)
 * meta      optional third line (12, tertiary)
 * badge     optional node rendered inline after the title, so it never adds a
 *           line and never breaks the row height
 * dim       paused entry — mutes the title
 */
export function ListRow({
  first,
  dim,
  onPress,
  onMenu,
  accessibilityLabel,
  testID,
  menuTestID,
  menuLabel,
  avatar,
  title,
  subtitle,
  meta,
  badge,
}) {
  // The divider never crosses a leading graphic; with no graphic it aligns to
  // the text. It is drawn above the row at that inset — never on the row itself.
  const inset = avatar ? Spacing.lg + 40 + 12 : Spacing.lg;

  return (
    <View>
      {/* Its own element: an inset divider is a line above the row, not a margin
          on the row. Margin on the wrapper indented every row after the first. */}
      {first ? null : <View style={[styles.divider, { marginLeft: inset }]} />}
      <View style={styles.rowWrap}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.rowBody, pressed ? styles.pressed : null]}
        testID={testID}
      >
        {avatar || null}

        <View style={styles.textBlock}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.title, dim ? styles.titleDim : null]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {badge || null}
          </View>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
          {meta ? (
            <Text style={styles.meta} numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
        </View>

      </Pressable>

      <RowMenuButton onPress={onMenu} label={menuLabel} testID={menuTestID} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  divider: { height: 1, backgroundColor: Colors.border },
  group: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },

  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
    backgroundColor: Colors.surface,
  },
  rowBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 68,
    paddingVertical: 14,
    paddingLeft: Spacing.lg,
    paddingRight: 0,
  },
  pressed: { backgroundColor: Colors.surfaceMuted },

  textBlock: { flex: 1, paddingRight: Spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: {
    flexShrink: 1,
    ...Typography.bodyStrong,
    fontSize: 16,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  titleDim: { color: Colors.textSecondary },
  subtitle: { ...Typography.caption, fontSize: 13, lineHeight: 18, color: Colors.textSecondary, marginTop: 2 },
  meta: { fontSize: 12, lineHeight: 16, color: Colors.textTertiary, marginTop: 3 },


});
