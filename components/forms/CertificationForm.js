import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';
import { EPA_608_CERT_TYPES } from '../../constants/mockData';
import Button from '../ui/Button';
import Input from '../ui/Input';

/**
 * CertificationForm — a technician's own EPA Section 608 credential.
 *
 * THE FOUR TYPES ARE EPA'S, NOT OURS
 * Type I, Type II, Type III and Universal are the categories EPA defines under
 * 40 CFR Part 82 Subpart F, offered here as fixed choices so nobody can type a
 * fifth one. Universal means Core plus all three types.
 *
 * NO EXPIRY FIELD, ON PURPOSE
 * EPA states that Section 608 Technician Certification credentials do not
 * expire — no renewal cycle, no continuing education, no retest. Adding an
 * expiry date would invent a deadline the regulation does not contain, and an
 * app that shows a renewal date that does not exist sends a technician chasing
 * a card that is already valid for life. The profile states the fact instead of
 * collecting a date.
 *
 * NO FORMAT VALIDATION ON THE NUMBER
 * Certification cards are issued by the EPA-approved certifying organization,
 * not by EPA, so the number's format varies by issuer and there is no central
 * registry to check it against. Anything typed is accepted as-is; guessing at a
 * pattern would reject real cards.
 */
export default function CertificationForm({ initial, onSubmit, onCancel }) {
  const [certType, setCertType] = useState(initial?.epaCertType || '');
  const [number, setNumber] = useState(initial?.epaCertNumber || '');
  const [org, setOrg] = useState(initial?.epaCertOrg || '');

  const handleSubmit = () => {
    onSubmit({
      epaCertType: certType.trim(),
      epaCertNumber: number.trim(),
      epaCertOrg: org.trim(),
    });
  };

  return (
    <View style={styles.form} testID="certification-form">
      <Text style={styles.label}>Certification type</Text>
      <View style={styles.chips}>
        {EPA_608_CERT_TYPES.map((t) => {
          const selected = certType === t;
          return (
            <Pressable
              key={t}
              onPress={() => setCertType(selected ? '' : t)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.chip, selected ? styles.chipSelected : null]}
              testID={`cert-type-${t.replace(/\s+/g, '-')}`}
            >
              <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>{t}</Text>
            </Pressable>
          );
        })}
      </View>

      <Input
        label="Certification number"
        value={number}
        onChangeText={setNumber}
        placeholder="As printed on your card"
        autoCapitalize="characters"
        testID="cert-number"
      />

      <Input
        label="Issuing organization"
        value={org}
        onChangeText={setOrg}
        placeholder="Who tested and issued the card"
        autoCapitalize="words"
        testID="cert-org"
      />

      <View style={styles.actions}>
        <Button title="Cancel" variant="secondary" onPress={onCancel} testID="cert-cancel" />
        <Button title="Save certification" onPress={handleSubmit} testID="cert-save" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
  label: { ...Typography.overline, color: Colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipSelected: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  chipText: { ...Typography.captionStrong, color: Colors.textSecondary },
  chipTextSelected: { color: Colors.textInverse },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
});
