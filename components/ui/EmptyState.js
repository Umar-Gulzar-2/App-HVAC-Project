import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../constants/theme';
import Button from './Button';

/**
 * EmptyState — first-use / no-results / all-done pattern.
 * Short title, one sentence, one full-width action within thumb reach.
 * icon: Ionicons name (e.g. 'folder-open-outline').
 */
export default function EmptyState({
  icon = 'ellipse-outline',
  title,
  message,
  actionLabel,
  onAction,
  testID,
}) {
  return (
    <View style={styles.container} testID={testID || 'empty-state'}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={30} color={Colors.accentDark} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <Button title={actionLabel} onPress={onAction} variant="accent" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xxl,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.subheading,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  message: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
  action: { marginTop: Spacing.xl, width: '100%', maxWidth: 300 },
});
