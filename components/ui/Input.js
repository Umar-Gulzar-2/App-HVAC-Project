import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

/**
 * Input — labeled field with inline error (Material 3 outlined style).
 * Controlled component: value + onChangeText. 54px min height for field use.
 */
export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = false,
  multiline = false,
  numberOfLines,
  editable = true,
  testID,
  accessibilityLabel,
  onSubmitEditing,
  returnKeyType,
  onBlur,
}) {
  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        testID={testID}
        accessibilityLabel={accessibilityLabel || label || placeholder}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor={Colors.textTertiary}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        multiline={multiline}
        numberOfLines={numberOfLines}
        editable={editable}
        style={[
          styles.field,
          multiline ? styles.multiline : null,
          error ? styles.fieldError : null,
          !editable ? styles.fieldDisabled : null,
        ]}
      />
      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: Spacing.lg },
  label: {
    ...Typography.captionStrong,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  field: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 15,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.textPrimary,
    minHeight: 54,
  },
  multiline: { minHeight: 104, textAlignVertical: 'top' },
  fieldError: { borderColor: Colors.danger },
  fieldDisabled: { backgroundColor: Colors.surfaceMuted, color: Colors.textTertiary },
  error: { ...Typography.caption, color: Colors.danger, marginTop: Spacing.xs },
});
