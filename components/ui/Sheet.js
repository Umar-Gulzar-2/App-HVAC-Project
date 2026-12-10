import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * Sheet — bottom sheet for short tasks (Material 3 / iOS pattern).
 *
 * Slides up from the bottom with a drag handle. Tap the scrim or the
 * close icon to dismiss. One title, focused content, one primary
 * action. Used for add/edit forms and row action menus so the list
 * behind it stays visible — the top-app way to do CRUD on mobile.
 */
export default function Sheet({ visible, title, onClose, children, testID }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      testID={testID || 'sheet'}
    >
      {/*
        The backdrop dismisses the sheet, but it is NOT marked as a button.
        accessibilityRole="button" makes react-native-web render a real <button>,
        and this one wraps the whole panel — close button, form fields and their
        buttons — which is nested interactive content: invalid HTML on web, and
        a screen reader announcing an entire form as a single control. The
        accessible way out is the Close button below; tapping the backdrop stays
        as a pointer convenience.
      */}
      <Pressable style={styles.scrim} onPress={onClose} testID="sheet-scrim">
        <Pressable style={styles.panel} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={10}
              testID="sheet-close"
            >
              <Ionicons name="close" size={24} color={Colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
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
    maxHeight: '88%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  title: { ...Typography.heading, fontSize: 18, color: Colors.textPrimary, flex: 1 },
  body: { flexGrow: 0 },
  bodyContent: { paddingBottom: Spacing.md },
});
