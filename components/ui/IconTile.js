import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Radius } from '../../constants/theme';
import { TileColors } from '../../constants/theme';

/**
 * IconTile — leading icon tile for list rows (iOS Settings / Material pattern).
 * Colored rounded square with a vector icon. tone: navy | teal | amber | green | red | slate | violet
 */
export default function IconTile({ icon, tone = 'navy', size = 44, testID }) {
  const t = TileColors[tone] || TileColors.navy;
  return (
    <View
      testID={testID}
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: Radius.md, backgroundColor: t.bg },
      ]}
    >
      <Ionicons name={icon} size={size * 0.52} color={t.fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
