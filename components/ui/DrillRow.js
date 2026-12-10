import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, TileColors, Typography } from '../../constants/theme';
import StatPill from './StatPill';
import RowMenuButton from './RowMenuButton';

/**
 * DrillRow — the app's row for tapping through to a detail screen.
 *
 * THE APP HAS TWO ROW SHAPES, AND THEY ANSWER DIFFERENT QUESTIONS
 * `ListRow` is a LEDGER entry: text-first, numbers right-aligned in a trailing
 * column, an overflow ⋯ as a sibling control. It answers "how much is here, and
 * what can I do to it?" — the administrator's catalog and technician roster.
 *
 * This is a DRILL-IN row: a leading tile, a name, one supporting line, a few
 * compact facts, and a chevron. It answers "which one of these is the place or
 * the machine I want?" Material 3 asks for exactly that of a leading icon — "a
 * quick visual cue that relates to the item's label text, helping people scan the
 * list" — and reserves trailing text for "a price, count, or date", which is what
 * the pills carry. The chevron is the iOS disclosure indicator: it says the row
 * pushes a screen before anyone taps it, which a ledger row must not imply
 * because it opens a menu instead.
 *
 * Field-service apps that technicians rate highest are the ones that put the
 * identifying facts on the row — client and address and time in Jobber, make,
 * model, serial and last service date on a Housecall Pro equipment item — so
 * nobody has to open a record to know where they are going. That is the job of
 * `subtitle` and `pills` here.
 *
 * TWO RULES KEPT FROM THE REST OF THE APP
 *  • Every row in a list carries the same elements in the same positions, so row
 *    height is constant down the screen. M3: "Don't vary the position of elements
 *    within a list." Mixed heights measurably slow scanning.
 *  • The divider is INSET to the text column and never crosses the leading tile —
 *    the iOS convention, and the same rule `ListRow` already follows. It is drawn
 *    as its own 1px element above the row, because insetting the row wrapper
 *    insets the row.
 *
 * The chevron is decorative and lives inside the row's single Pressable, so the
 * row is one control: no nested interactive elements, and one 88dp target that
 * works with gloves on. It is also a PROMISE: it says this row pushes a screen.
 * A caller whose row cannot open anything — a history entry whose appliance has
 * left the register, say — passes `chevron={false}` and no onPress, so nothing in
 * the row claims otherwise.
 *
 * MANAGED ROWS END WITH A KEBAB INSTEAD
 * Pass `menu` ({ onPress, label, testID }) for a row that is edited in place —
 * the administrator's catalog entries. The kebab renders as a SIBLING of the
 * row's Pressable (never inside it: two nested accessibility buttons are invalid
 * HTML on the web), and the chevron steps aside, because a row that opens a
 * sheet does not push a screen.
 */
export default function DrillRow({
  first,
  icon,
  tone = 'teal',
  title,
  subtitle,
  meta,
  pills = [],
  badge,
  onPress,
  chevron = true,
  menu,
  accessibilityLabel,
  testID,
}) {
  const t = TileColors[tone] || TileColors.teal;

  return (
    <View testID={testID ? `${testID}-wrap` : undefined}>
      {/*
        The hairline is its own element, inset to the text column. Putting the
        margin on the row wrapper — the first version of this component — indented
        the whole of every row after the first, tile and text together, so the
        list read as a staircase. A divider is a line, not a container.
      */}
      {first ? null : <View style={styles.divider} />}
      <View style={styles.line}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.row, styles.rowFlex, pressed ? styles.pressed : null]}
        testID={testID}
      >
        {icon ? (
          <View style={[styles.tile, { backgroundColor: t.bg }]}>
            <Ionicons name={icon} size={22} color={t.fg} />
          </View>
        ) : null}

        <View style={styles.main}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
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
          {pills.length ? (
            <View style={styles.pills}>
              {pills.map((p) => (
                <StatPill key={p.text} icon={p.icon} text={p.text} testID={p.testID} />
              ))}
            </View>
          ) : null}
        </View>

        {/* A managed row ends with a kebab, a drilling row with a chevron —
            never both: the kebab says "this row has management actions here",
            the chevron says "this row pushes a screen". */}
        {chevron && !menu ? (
          <Ionicons name="chevron-forward" size={20} color={Colors.textTertiary} />
        ) : null}
      </Pressable>
      {menu ? (
        <RowMenuButton onPress={menu.onPress} label={menu.label} testID={menu.testID} />
      ) : null}
      </View>
    </View>
  );
}


// The divider starts where the text starts: past the 46dp tile and its 16dp gap.
const TEXT_INSET = 46 + Spacing.lg;

const styles = StyleSheet.create({
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: TEXT_INSET },
  line: { flexDirection: 'row', alignItems: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    minHeight: 88,
    paddingVertical: Spacing.lg,
  },
  rowFlex: { flex: 1 },
  pressed: { backgroundColor: Colors.surfaceMuted },
  tile: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: {
    flexShrink: 1,
    ...Typography.bodyStrong,
    fontSize: 15,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  subtitle: { ...Typography.caption, fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  meta: { fontSize: 12, lineHeight: 16, color: Colors.textTertiary, marginTop: 2 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm },
});
