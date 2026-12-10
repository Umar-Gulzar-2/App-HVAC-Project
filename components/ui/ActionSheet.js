import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * ActionSheet — row action menu (iOS action sheet / Material menu).
 *
 * Tapping the ⋯ on a row opens this sheet with the actions for that
 * object: Edit, plus Deactivate/Delete (destructive, red). The object
 * stays visible behind the scrim so the user never loses context.
 * actions: [{ icon, label, onPress, destructive? }]
 */
export default function ActionSheet({ visible, title, actions, onClose, testID }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      testID={testID || 'action-sheet'}
    >
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Dismiss menu">
        <Pressable style={styles.panel} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          {title ? (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {actions.map((action) => (
            <Pressable
              key={action.label}
              onPress={() => {
                onClose();
                action.onPress();
              }}
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, pressed ? styles.rowPressed : null]}
              testID={action.testID || `action-${action.label}`}
            >
              <Ionicons
                name={action.icon}
                size={20}
                color={action.destructive ? Colors.danger : Colors.primary}
              />
              <Text
                style={[
                  styles.rowLabel,
                  action.destructive ? styles.rowLabelDestructive : null,
                ]}
              >
                {action.label}
              </Text>
            </Pressable>
          ))}
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cancel, pressed ? styles.rowPressed : null]}
            testID="action-cancel"
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(15, 42, 68, 0.45)',
    justifyContent: 'flex-end',
  },
  panel: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.captionStrong,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingVertical: 16,
    minHeight: 52,
  },
  rowPressed: { opacity: 0.6 },
  rowLabel: { ...Typography.body, color: Colors.textPrimary },
  rowLabelDestructive: { color: Colors.danger },
  cancel: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    minHeight: 52,
    justifyContent: 'center',
  },
  cancelText: { ...Typography.bodyStrong, color: Colors.primary },
});
