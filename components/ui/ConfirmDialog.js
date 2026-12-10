import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * ConfirmDialog — in-app confirmation for destructive actions.
 *
 * Top apps never use browser popups for delete. This centered dialog
 * names the consequence in plain words, with Cancel (safe) and a
 * destructive confirm. Used before deactivating or deleting records.
 */
export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
  testID,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      testID={testID || 'confirm-dialog'}
    >
      <View style={styles.scrim}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cancel, pressed ? styles.pressed : null]}
              testID="confirm-cancel"
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              style={({ pressed }) => [styles.confirm, pressed ? styles.pressed : null]}
              testID="confirm-ok"
            >
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(15, 42, 68, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  dialog: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xxl,
    width: '100%',
    maxWidth: 360,
  },
  title: { ...Typography.heading, fontSize: 17, color: Colors.textPrimary },
  message: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: Spacing.sm, lineHeight: 20 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md, marginTop: Spacing.xxl },
  cancel: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderRadius: Radius.pill,
    minHeight: 44,
    justifyContent: 'center',
  },
  cancelText: { ...Typography.buttonSmall, color: Colors.primary },
  confirm: {
    backgroundColor: Colors.danger,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderRadius: Radius.pill,
    minHeight: 44,
    justifyContent: 'center',
  },
  confirmText: { ...Typography.buttonSmall, color: Colors.textInverse },
  pressed: { opacity: 0.85 },
});
