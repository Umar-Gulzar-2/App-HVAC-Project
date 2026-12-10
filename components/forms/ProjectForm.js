import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Spacing } from '../../constants/theme';
import Input from '../ui/Input';
import Button from '../ui/Button';

/**
 * ProjectForm — add or edit a commercial project.
 *
 * Short form (name, address, contact) in a bottom sheet. Save is
 * enabled once the required fields are filled.
 */
export default function ProjectForm({ initial, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name || '');
  const [address, setAddress] = useState(initial?.address || '');
  const [contact, setContact] = useState(initial?.contact || '');

  const valid = name.trim().length > 1 && address.trim().length > 3;

  const handleSave = () => {
    if (!valid) return;
    onSubmit({
      ...(initial?.id ? { id: initial.id } : {}),
      name: name.trim(),
      address: address.trim(),
      contact: contact.trim(),
    });
  };

  return (
    <View>
      <Input
        label="Project name"
        value={name}
        onChangeText={setName}
        placeholder="e.g. Riverside Office Tower"
        autoCapitalize="words"
        testID="project-name"
      />
      <Input
        label="Address"
        value={address}
        onChangeText={setAddress}
        placeholder="Street, City, ST"
        autoCapitalize="words"
        testID="project-address"
      />
      <Input
        label="Site contact (optional)"
        value={contact}
        onChangeText={setContact}
        placeholder="e.g. Facilities — D. Chen"
        autoCapitalize="words"
        testID="project-contact"
      />
      <View style={styles.actions}>
        <Button title="Cancel" variant="ghost" onPress={onCancel} style={styles.half} testID="form-cancel" />
        <Button
          title={initial ? 'Save changes' : 'Add project'}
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
