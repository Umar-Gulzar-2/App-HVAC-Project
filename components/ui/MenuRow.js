import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../constants/theme';
import IconTile from './IconTile';

/**
 * MenuRow — grouped-list row (iOS Settings pattern).
 * Leading icon tile + title + optional subtitle + trailing chevron or value.
 * Rows stack inside a white container with inset dividers.
 */
export default function MenuRow({
  icon,
  tone = 'navy',
  title,
  subtitle,
  value,
  onPress,
  last = false,
  testID,
}) {
  const Row = onPress ? Pressable : View;
  return (
    <Row testID={testID} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}>
      <View style={styles.row}>
        {icon ? <IconTile icon={icon} tone={tone} size={38} /> : null}
        <View style={styles.main}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {value ? <Text style={styles.value}>{value}</Text> : null}
        {onPress ? <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} /> : null}
      </View>
      {!last ? <View style={styles.divider} /> : null}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 60,
    gap: Spacing.md,
  },
  main: { flex: 1 },
  title: { ...Typography.body, color: Colors.textPrimary },
  subtitle: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  value: { ...Typography.bodySmall, color: Colors.textTertiary },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: Spacing.lg },
});
