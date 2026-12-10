import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Spacing } from '../../constants/theme';
import Input from '../ui/Input';
import Button from '../ui/Button';

/**
 * TechnicianForm — add or edit a technician account.
 *
 * Short form (name, email, phone) in a bottom sheet. Save is
 * enabled once the required fields are filled. On save, calls
 * onSubmit with the form data and closes.
 */
export default function TechnicianForm({ initial, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [phone, setPhone] = useState(initial?.phone || '');

  const valid = name.trim().length > 1 && email.trim().includes('@');

  const handleSave = () => {
    if (!valid) return;
    onSubmit({
      ...(initial?.id ? { id: initial.id } : {}),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role: 'technician',
    });
  };

  return (
    <View>
      <Input
        label="Full name"
        value={name}
        onChangeText={setName}
        placeholder="e.g. James Rivera"
        autoCapitalize="words"
        testID="tech-name"
      />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="name@company.com"
        keyboardType="email-address"
        testID="tech-email"
      />
      <Input
        label="Phone (optional)"
        value={phone}
        onChangeText={setPhone}
        placeholder="(214) 555-0100"
        keyboardType="phone-pad"
        testID="tech-phone"
      />
      <View style={styles.actions}>
        <Button title="Cancel" variant="ghost" onPress={onCancel} style={styles.half} testID="form-cancel" />
        <Button
          title={initial ? 'Save changes' : 'Add technician'}
          onPress={handleSave}
          disabled={!valid}
          style={styles.half}
          testID="form-save"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  half: { flex: 1 },
});
