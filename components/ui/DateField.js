import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';
import { formatDate } from '../../utils/format';
import Sheet from './Sheet';

/**
 * DateField — a calendar the platform already built, behind a form field.
 *
 * WHY THE SYSTEM PICKER RATHER THAN A HAND-BUILT CALENDAR
 * On mobile the native control is the standard choice: it is optimised for
 * touch, it is what the person has used in every other app on the phone, and
 * people complete date fields measurably faster with it than with a custom
 * calendar. A hand-built grid also carries the accessibility burden (focus
 * management, screen-reader announcements, keyboard navigation) that the
 * platform control already satisfies. On Android this opens the Material
 * calendar dialog, which includes its own keyboard-input toggle, so a date can
 * still be typed instead of tapped.
 *
 * PLATFORM DIFFERENCE, HIDDEN BEHIND ONE PROP SHAPE
 * Android: mounting the component opens the dialog and it unmounts itself when
 * it closes, so the picker is rendered only while open. iOS: it renders a view
 * in place, so it goes inside a bottom sheet with an inline calendar.
 * `DateField.web.js` covers the browser, where this package has no
 * implementation at all.
 *
 * The sheet closes as soon as a day is chosen — a single date needs no Confirm.
 */
export default function DateField({
  label,
  value,
  onChange,
  minimumDate,
  maximumDate,
  placeholder = 'Select a date',
  testID,
}) {
  const [open, setOpen] = useState(false);
  const date = value instanceof Date && !Number.isNaN(value.getTime()) ? value : new Date();

  const handleChange = (event, selected) => {
    // Android dismisses its own dialog, so the flag is dropped either way.
    setOpen(false);
    if (event?.type === 'dismissed' || !selected) return; // Cancel — keep what was there
    onChange(selected);
  };

  const picker = (display) => (
    <DateTimePicker
      value={date}
      mode="date"
      display={display}
      minimumDate={minimumDate}
      maximumDate={maximumDate}
      onChange={handleChange}
      testID={`${testID}-picker`}
    />
  );

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value ? formatDate(value) : placeholder}`}
        accessibilityState={{ expanded: open }}
        style={styles.field}
        testID={testID}
      >
        <Ionicons
          name="calendar-outline"
          size={20}
          color={value ? Colors.accentDark : Colors.textTertiary}
        />
        <Text
          style={[styles.fieldText, value ? null : styles.placeholderText]}
          numberOfLines={1}
        >
          {value ? formatDate(value) : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={20} color={Colors.textTertiary} />
      </Pressable>

      {Platform.OS === 'android' ? open ? picker('default') : null : null}

      {Platform.OS !== 'android' ? (
        <Sheet
          visible={open}
          title={label}
          onClose={() => setOpen(false)}
          testID={`${testID}-sheet`}
        >
          {picker('inline')}
        </Sheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Matches Input and SelectField so the three read as one family.
  wrapper: { marginBottom: Spacing.lg },
  label: { ...Typography.captionStrong, color: Colors.textPrimary, marginBottom: Spacing.sm },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    minHeight: 54,
  },
  fieldText: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 16, flex: 1 },
  placeholderText: { color: Colors.textTertiary, fontWeight: '400' },
});
