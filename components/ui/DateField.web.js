import React from 'react';
import { Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * DateField for the BROWSER.
 *
 * `@react-native-community/datetimepicker` has no web implementation — it
 * renders nothing and logs "DateTimePicker is not supported on: web", which
 * would leave a dead field in the web preview. Metro picks this file for the
 * web bundle, so the phone keeps the native calendar and the browser gets the
 * browser's own, which is the recommended control there: it opens a real
 * calendar, it accepts typed dates, and it needs no dependency.
 *
 * Same prop contract as DateField.js — value and onChange speak Date objects —
 * so InstallUnit does not know or care which platform it is on.
 */

/**
 * Local-time YYYY-MM-DD. Built from the date's own year/month/day rather than
 * toISOString(), which converts to UTC and can shift the day by one for anyone
 * not on GMT — an install logged on 17 November must not be stored as 16
 * November or 18 November because of the timezone.
 */
function toISO(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Back to a local Date, so the value stored matches what native would store. */
function fromISO(text) {
  const parts = String(text || '').split('-');
  if (parts.length !== 3) return null;
  const [y, m, d] = parts.map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default function DateField({
  label,
  value,
  onChange,
  minimumDate,
  maximumDate,
  testID,
}) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <input
        data-testid={testID}
        type="date"
        aria-label={label}
        value={toISO(value)}
        min={toISO(minimumDate) || undefined}
        max={toISO(maximumDate) || undefined}
        onChange={(event) => {
          const picked = fromISO(event.target.value);
          if (picked) onChange(picked);
        }}
        style={styles.input}
      />
    </View>
  );
}

/**
 * A plain object, not StyleSheet.create: this element is real DOM, so it takes
 * CSS properties (boxSizing, cursor) that are not React Native style keys.
 * 16px font keeps iOS Safari from zooming the page on focus.
 */
const styles = {
  wrapper: { marginBottom: Spacing.lg },
  label: { ...Typography.captionStrong, color: Colors.textPrimary, marginBottom: Spacing.sm },
  input: {
    display: 'block',
    boxSizing: 'border-box',
    width: '100%',
    minHeight: 54,
    padding: `${Spacing.md}px ${Spacing.lg}px`,
    fontSize: 16,
    lineHeight: '22px',
    fontFamily: 'inherit',
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    border: `1.5px solid ${Colors.border}`,
    borderRadius: Radius.md,
    outline: 'none',
    cursor: 'pointer',
  },
};
