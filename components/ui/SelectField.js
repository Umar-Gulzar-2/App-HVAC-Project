import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';
import Sheet from './Sheet';

/**
 * SelectField — choose ONE value from a list, shown as a form field.
 *
 * WHY A FIELD THAT OPENS A LIST, RATHER THAN CHIPS OR A NATIVE SPINNER
 * Material 3 puts single-select form values in an exposed dropdown menu, and
 * says that "on mobile, a native picker can instead be used" — so the list opens
 * in a bottom sheet. A sheet keeps two-line options readable (a native spinner
 * flattens "Carrier 38MURA" and "Split System · 3 tons" into one truncated
 * line), it works the same on web and native with no extra dependency, and it
 * costs one row of the form instead of one row per option. Chips stay for short
 * fixed enums such as refrigerant type, where every option is visible at once
 * and one tap beats opening anything.
 *
 * The field always shows its current value, so confirming a choice never means
 * reopening the list.
 *
 * options: [{ value, title, subtitle }]
 */
export default function SelectField({
  label,
  value,
  options,
  onSelect,
  placeholder = 'Select',
  icon = 'chevron-forward',
  emptyText = 'Nothing to choose from yet',
  testID,
  accessibilityLabel,
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  const choose = (optionValue) => {
    onSelect(optionValue);
    setOpen(false);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        accessibilityState={{ expanded: open }}
        style={[styles.field, selected ? null : styles.fieldEmpty]}
        testID={testID}
      >
        <View style={styles.fieldMain}>
          <Text
            style={[styles.fieldTitle, selected ? null : styles.placeholderText]}
            numberOfLines={1}
          >
            {selected ? selected.title : placeholder}
          </Text>
          {selected?.subtitle ? (
            <Text style={styles.fieldSubtitle} numberOfLines={1}>
              {selected.subtitle}
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-down" size={20} color={Colors.textTertiary} />
      </Pressable>

      <Sheet
        visible={open}
        title={label}
        onClose={() => setOpen(false)}
        testID={`${testID}-sheet`}
      >
        {options.length === 0 ? (
          <Text style={styles.empty} testID={`${testID}-empty`}>
            {emptyText}
          </Text>
        ) : (
          <View style={styles.optionList}>
            {options.map((o) => {
              const isSelected = o.value === value;
              return (
                <Pressable
                  key={o.value}
                  onPress={() => choose(o.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={[styles.option, isSelected ? styles.optionSelected : null]}
                  testID={`${testID}-option-${o.value}`}
                >
                  <View style={[styles.optionIcon, isSelected ? styles.optionIconSelected : null]}>
                    <Ionicons
                      name={icon}
                      size={18}
                      color={isSelected ? Colors.textInverse : Colors.accentDark}
                    />
                  </View>
                  <View style={styles.optionMain}>
                    <Text
                      style={[styles.optionTitle, isSelected ? styles.optionTitleSelected : null]}
                      numberOfLines={1}
                    >
                      {o.title}
                    </Text>
                    {o.subtitle ? (
                      <Text style={styles.optionSubtitle} numberOfLines={1}>
                        {o.subtitle}
                      </Text>
                    ) : null}
                  </View>
                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={22} color={Colors.accent} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  // Matches Input exactly so a form mixing text fields and select fields reads
  // as one family rather than two.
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
    paddingVertical: Spacing.sm,
  },
  fieldEmpty: { borderColor: Colors.border },
  fieldMain: { flex: 1 },
  fieldTitle: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 16 },
  fieldSubtitle: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  placeholderText: { color: Colors.textTertiary, fontWeight: '400' },

  optionList: { gap: Spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 60,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
  },
  optionSelected: { borderColor: Colors.accent, backgroundColor: Colors.accentSoft },
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconSelected: { backgroundColor: Colors.accent },
  optionMain: { flex: 1 },
  optionTitle: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 15 },
  optionTitleSelected: { color: Colors.accentDark },
  optionSubtitle: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  empty: { ...Typography.bodySmall, color: Colors.textTertiary, textAlign: 'center', paddingVertical: Spacing.lg },
});
