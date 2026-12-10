import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Typography } from '../../constants/theme';

/**
 * FactStrip — two or three headline numbers side by side, separated by hairlines.
 *
 * A layout primitive only: it draws the cells and the dividers and nothing else,
 * so the caller owns the container. The administrator's Service history wraps it
 * in its own bordered surface; the technician's log-a-visit site header puts it
 * inside a card under a hairline. Same numbers, same rhythm, no duplicated
 * implementation of the cell.
 *
 * `tone` picks the role colour for the values — navy for the administrator, teal
 * for the technician — because the two workspaces have separate visual identities
 * everywhere else, and a summary strip is the most prominent thing on the screen.
 *
 * items: [{ value, label }]
 */
export default function FactStrip({ items = [], tone = 'navy', testID }) {
  const valueColor = tone === 'teal' ? Colors.accentDark : Colors.primary;
  return (
    <View style={styles.row} testID={testID}>
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          {i > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.cell}>
            <Text style={[styles.value, { color: valueColor }]} numberOfLines={1}>
              {item.value}
            </Text>
            <Text style={styles.label} numberOfLines={2}>
              {item.label}
            </Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  cell: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  value: { ...Typography.stat, fontSize: 22, lineHeight: 26 },
  label: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
    textAlign: 'center',
    fontSize: 11,
  },
  divider: { width: 1, alignSelf: 'stretch', backgroundColor: Colors.border, marginVertical: 4 },
});
