import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../constants/theme';

/**
 * RowMenuButton — the 44x44 overflow (kebab) control for a managed list row.
 *
 * Lives on its own because TWO row shapes need it: the ledger row (`ListRow`,
 * the technician roster) and the drill-in row (`DrillRow`, the catalog and
 * everything else). Both render it as a SIBLING of the row's Pressable, never
 * inside it: both carry accessibilityRole="button", which react-native-web
 * renders as a real HTML <button>, and a <button> inside a <button> is invalid
 * HTML. They are two independent controls anyway — the row is the primary
 * action, the kebab opens the secondary ones.
 */
export default function RowMenuButton({ onPress, label, testID }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.menuButton, pressed ? styles.pressed : null]}
      testID={testID}
    >
      <Ionicons name="ellipsis-horizontal" size={20} color={Colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -Spacing.xs,
    borderRadius: Radius.sm,
  },
  pressed: { backgroundColor: Colors.surfaceMuted },
});
