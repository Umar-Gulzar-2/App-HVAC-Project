import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../constants/theme';
import IconTile from './IconTile';

/**
 * FlatRow — flat list row directly on the background (no card container).
 * Icon tile + title + subtitle + trailing value/chevron, hairline divider
 * between rows. Space separates groups; rows never sit inside boxes.
 */
export default function FlatRow({
  icon,
  tone = 'navy',
  title,
  subtitle,
  trailing,
  onPress,
  last = false,
  testID,
}) {
  const Row = onPress ? Pressable : View;
  return (
    <Row testID={testID} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}>
      <View style={styles.row}>
        {icon ? <IconTile icon={icon} tone={tone} size={40} /> : null}
        <View style={styles.main}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {trailing ? <Text style={styles.trailing}>{trailing}</Text> : null}
        {onPress ? (
          <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
        ) : null}
      </View>
      {!last ? <View style={styles.divider} /> : null}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    minHeight: 64,
    gap: Spacing.md,
  },
  main: { flex: 1 },
  title: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 14 },
  subtitle: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  trailing: { ...Typography.captionStrong, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border },
});
