import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../constants/theme';
import { TileColors } from '../../constants/theme';

/**
 * QuickTile — bento quick-action tile (2-column grid).
 * Icon tile + label + optional sublabel. Tappable.
 */
export default function QuickTile({ icon, tone = 'navy', label, sublabel, onPress, testID }) {
  const t = TileColors[tone] || TileColors.navy;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.tile, pressed ? styles.pressed : null]}
    >
      <View style={[styles.iconWrap, { backgroundColor: t.bg }]}>
        <Ionicons name={icon} size={24} color={t.fg} />
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      {sublabel ? (
        <Text style={styles.sublabel} numberOfLines={1}>
          {sublabel}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.sm,
    minWidth: 140,
  },
  pressed: { opacity: 0.92 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  label: { ...Typography.bodyStrong, color: Colors.textPrimary },
  sublabel: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
});
