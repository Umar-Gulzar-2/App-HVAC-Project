import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';
import Input from '../ui/Input';
import Button from '../ui/Button';

/**
 * ModelForm — add or edit a reusable AC model.
 *
 * Short form (manufacturer, model, equipment type, capacity) in a
 * bottom sheet. Equipment type is a chip picker — one tap, no typing.
 */
const EQUIPMENT_TYPES = ['Rooftop Unit', 'Split System', 'VRF', 'Chiller', 'Other'];

export default function ModelForm({ initial, onSubmit, onCancel }) {
  const [manufacturer, setManufacturer] = useState(initial?.manufacturer || '');
  const [model, setModel] = useState(initial?.model || '');
  const [equipmentType, setEquipmentType] = useState(initial?.equipmentType || 'Rooftop Unit');
  const [capacity, setCapacity] = useState(initial?.capacity || '');

  const valid = manufacturer.trim().length > 1 && model.trim().length > 1;

  const handleSave = () => {
    if (!valid) return;
    onSubmit({
      ...(initial?.id ? { id: initial.id } : {}),
      manufacturer: manufacturer.trim(),
      model: model.trim(),
      equipmentType,
      capacity: capacity.trim(),
    });
  };

  return (
    <View>
      <Input
        label="Manufacturer"
        value={manufacturer}
        onChangeText={setManufacturer}
        placeholder="e.g. Carrier"
        autoCapitalize="words"
        testID="model-manufacturer"
      />
      <Input
        label="Model"
        value={model}
        onChangeText={setModel}
        placeholder="e.g. 48TC*24"
        autoCapitalize="characters"
        testID="model-model"
      />
      <Text style={styles.label}>Equipment type</Text>
      <View style={styles.chips}>
        {EQUIPMENT_TYPES.map((t) => (
          <Pressable
            key={t}
            onPress={() => setEquipmentType(t)}
            accessibilityRole="button"
            accessibilityState={{ selected: equipmentType === t }}
            style={[styles.chip, equipmentType === t ? styles.chipSelected : null]}
            testID={`equip-${t}`}
          >
            <Text style={[styles.chipText, equipmentType === t ? styles.chipTextSelected : null]}>
              {t}
            </Text>
          </Pressable>
        ))}
      </View>
      <Input
        label="Capacity (optional)"
        value={capacity}
        onChangeText={setCapacity}
        placeholder="e.g. 20 tons"
        testID="model-capacity"
      />
      <View style={styles.actions}>
        <Button title="Cancel" variant="ghost" onPress={onCancel} style={styles.half} testID="form-cancel" />
        <Button
          title={initial ? 'Save changes' : 'Add AC model'}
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
  label: { ...Typography.captionStrong, color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: Spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
    minHeight: 40,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: Colors.primary },
  chipText: { ...Typography.buttonSmall, color: Colors.textSecondary },
  chipTextSelected: { color: Colors.textInverse },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  half: { flex: 1 },
});
