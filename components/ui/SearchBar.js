import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * SearchBar — rounded search field, used at the top of list screens.
 *
 * Real Ionicons rather than text glyphs: a "⌕" character renders differently
 * across Android fonts and sits off the optical centre of its box.
 * The clear button is a Pressable with a 44×44 target, not a tappable Text.
 */
export default function SearchBar({ value, onChangeText, placeholder = 'Search…', testID }) {
  return (
    <View style={styles.bar} testID={testID || 'search-bar'}>
      <Ionicons name="search" size={18} color={Colors.textTertiary} style={styles.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textTertiary}
        accessibilityLabel={placeholder}
        style={styles.input}
        testID={testID ? `${testID}-input` : undefined}
      />
      {value ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          style={styles.clear}
          testID={testID ? `${testID}-clear` : undefined}
        >
          <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    minHeight: 48,
    marginBottom: Spacing.lg,
  },
  icon: { marginRight: Spacing.sm },
  input: { ...Typography.body, flex: 1, color: Colors.textPrimary, paddingVertical: 12 },
  clear: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -Spacing.md,
  },
});
