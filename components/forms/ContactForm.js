import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Spacing } from '../../constants/theme';
import { isValidEmail } from '../../utils/validators';
import Button from '../ui/Button';
import Input from '../ui/Input';

/**
 * ContactForm — the two fields a technician owns on their own record.
 *
 * SCOPE IS DELIBERATELY NARROW
 * The administrator owns the technician account: name, role and access status
 * are changed in Technician Accounts, not here. A technician keeps their own
 * reachability current — the email dispatch writes to and the number called when
 * a job goes sideways. Two fields, one owner each, no overlap.
 *
 * Email is format-checked because a mistyped address means the technician never
 * sees what the office sent. Phone is not: formats vary and a wrong-looking
 * number is still reachable, so blocking it would only annoy someone in the
 * field.
 */
export default function ContactForm({ initial, onSubmit, onCancel }) {
  const [email, setEmail] = useState(initial?.email || '');
  const [phone, setPhone] = useState(initial?.phone || '');
  const [touched, setTouched] = useState(false);

  const emailInvalid = Boolean(email.trim()) && !isValidEmail(email.trim());
  const canSave = !emailInvalid;

  const handleSubmit = () => {
    setTouched(true);
    if (!canSave) return;
    onSubmit({ email: email.trim(), phone: phone.trim() });
  };

  return (
    <View style={styles.form} testID="contact-form">
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(true)}
        placeholder="you@company.com"
        keyboardType="email-address"
        error={touched && emailInvalid ? 'Enter an email address in the form name@company.com' : undefined}
        testID="contact-email"
      />

      <Input
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        placeholder="(214) 555-0000"
        keyboardType="phone-pad"
        testID="contact-phone"
      />

      <View style={styles.actions}>
        <Button title="Cancel" variant="secondary" onPress={onCancel} testID="contact-cancel" />
        <Button
          title="Save contact details"
          onPress={handleSubmit}
          disabled={touched && !canSave}
          testID="contact-save"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
});
