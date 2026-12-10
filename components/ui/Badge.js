import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * Badge — status pill (color-coded for instant recognition, per field-service UX).
 * tone: success | warning | danger | info | neutral | attention | accent
 */
const TONE_STYLES = {
  success: { bg: Colors.successBg, border: Colors.successBorder, text: Colors.success },
  warning: { bg: Colors.warningBg, border: Colors.warningBorder, text: Colors.warning },
  danger: { bg: Colors.dangerBg, border: Colors.dangerBorder, text: Colors.danger },
  info: { bg: Colors.infoBg, border: Colors.infoBorder, text: Colors.info },
  neutral: { bg: Colors.surfaceMuted, border: Colors.border, text: Colors.textSecondary },
  attention: { bg: Colors.attentionBg, border: Colors.attentionBorder, text: Colors.attention },
  accent: { bg: Colors.accentLight, border: '#B7E6EF', text: Colors.accentDark },
};

export default function Badge({ label, tone = 'neutral', style, testID }) {
  const t = TONE_STYLES[tone] || TONE_STYLES.neutral;
  return (
    <View
      testID={testID}
      style={[styles.pill, { backgroundColor: t.bg, borderColor: t.border }, style]}
    >
      <Text style={[styles.text, { color: t.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  text: { ...Typography.captionStrong, fontSize: 12, lineHeight: 16 },
});
