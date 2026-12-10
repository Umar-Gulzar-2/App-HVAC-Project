import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../constants/theme';
import Card from './Card';
import Badge from './Badge';
import IconTile from './IconTile';

/**
 * ListItem — scannable row (Jobber/Housecall Pro pattern):
 * leading icon tile → identity (title) → context (subtitle + meta) → badge.
 * Everything needed to decide is visible without tapping.
 */
export default function ListItem({
  icon,
  tone = 'navy',
  title,
  subtitle,
  meta,
  badgeLabel,
  badgeTone = 'neutral',
  onPress,
  testID,
  rightContent,
}) {
  return (
    <Card onPress={onPress} testID={testID} style={styles.card}>
      <View style={styles.row}>
        {icon ? <IconTile icon={icon} tone={tone} size={46} /> : null}
        <View style={styles.main}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
          {meta ? (
            <Text style={styles.meta} numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
          {badgeLabel ? (
            <View style={styles.badgeRow}>
              <Badge label={badgeLabel} tone={badgeTone} />
            </View>
          ) : null}
        </View>
        <View style={styles.right}>
          {rightContent}
          {onPress ? (
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          ) : null}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
  main: { flex: 1 },
  title: { ...Typography.bodyStrong, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  meta: { ...Typography.caption, color: Colors.textTertiary, marginTop: 4 },
  badgeRow: { marginTop: Spacing.sm },
  right: { alignItems: 'flex-end', justifyContent: 'center', paddingTop: 4 },
});
