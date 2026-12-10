import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../constants/theme';

/**
 * SectionHeader — overline title + optional "See all" action.
 *
 * `first` drops the 32dp section gap for the header that OPENS a screen. That gap
 * exists to separate one section from the next further down a page; at the top of
 * a screen it stacks on the scroll container's own padding and leaves a hole
 * under the native header, which reads as a layout that forgot something.
 */
export default function SectionHeader({ title, actionLabel, onAction, first, testID, actionTestID }) {
  return (
    <View style={[styles.row, first ? styles.rowFirst : null]} testID={testID}>
      <Text style={styles.title}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={8}
          testID={actionTestID}
        >
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xxxl,
    marginBottom: Spacing.md,
  },
  rowFirst: { marginTop: 0 },
  title: { ...Typography.overline, color: Colors.textTertiary },
  action: { ...Typography.captionStrong, color: Colors.accentDark },
});
