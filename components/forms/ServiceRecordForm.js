import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';
import { SERVICE_TYPES } from '../../constants/mockData';
import Button from '../ui/Button';
import DateField from '../ui/DateField';
import Input from '../ui/Input';

/**
 * ServiceRecordForm — log one visit against ONE known appliance.
 *
 * IT CAN ONLY BE OPENED FROM A UNIT
 * The old standalone form did not know which unit it was for, so a "saved" visit
 * had nothing to attach to. This form is always opened from a unit's own screen,
 * which is why the unit, the site and the technician are shown read-only at the
 * top: the person logging the visit can see what it will be filed against before
 * typing anything.
 *
 * NO INSTALLATION TYPE
 * A first-time install is its own flow (Install a Unit) that assigns the permanent
 * unit ID and registers the appliance. SERVICE_TYPES no longer includes
 * 'Installation', so it cannot be picked here.
 *
 * REPLACEMENT HANDS OFF TO THE INSTALL FLOW
 * A replacement is logged against the unit being taken out of service — that visit
 * is the evidence the old appliance was worked on — and the new appliance still has
 * to be registered. So when Replacement is chosen the save button says what it will
 * do next and, after saving, carries the technician into Install a Unit with the
 * same site already chosen. One tap, no lost visit, no unregistered equipment.
 *
 * WHO AND WHEN ARE NOT TYPED
 * The technician comes from the signed-in profile, and the date comes from the
 * platform calendar. Both are records an inspector reads: 40 CFR Part 82 Subpart F
 * expects the date, the type of service, the quantity of refrigerant added and who
 * performed the work. Letting either be typed freely is how a visit ends up
 * attributed to nobody or dated "last tuesday".
 *
 * Refrigerant added defaults to "0 lbs" rather than empty, because zero is an
 * answer — a recovery-only visit adds nothing — and an empty field on a
 * refrigerant visit is an incomplete record.
 */
export default function ServiceRecordForm({ unit, project, technician, onSubmit, onCancel }) {
  const [type, setType] = useState(SERVICE_TYPES[0]);
  const [date, setDate] = useState(() => new Date());
  const [workPerformed, setWorkPerformed] = useState('');
  const [refrigerantAdded, setRefrigerantAdded] = useState('0 lbs');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState(false);

  const isReplacement = type === 'Replacement';
  const workError =
    touched && !workPerformed.trim() ? 'Describe what was done during this visit.' : undefined;
  const refrigerantError =
    touched && !refrigerantAdded.trim()
      ? 'Enter the quantity added — 0 lbs if none was added.'
      : undefined;
  const canSave = Boolean(workPerformed.trim()) && Boolean(refrigerantAdded.trim());

  const handleSave = () => {
    setTouched(true);
    if (!canSave) return;
    onSubmit(
      {
        type,
        date,
        workPerformed: workPerformed.trim(),
        refrigerantAdded: refrigerantAdded.trim(),
        notes: notes.trim(),
      },
      // After a replacement the new appliance still has to be registered.
      { thenInstall: isReplacement }
    );
  };

  return (
    <View style={styles.form} testID="service-record-form">
      {/* What this visit is filed against — read-only, always visible */}
      <View style={styles.context} testID="form-context">
        <Text style={styles.contextTitle} numberOfLines={1}>
          {unit.manufacturer} {unit.model}
        </Text>
        <Text style={styles.contextMeta} numberOfLines={1}>
          {unit.unitId} · Serial {unit.serialNumber}
        </Text>
        <Text style={styles.contextMeta} numberOfLines={1}>
          {project?.name || unit.projectName}
        </Text>
      </View>

      <View style={styles.readOnlyRow} testID="form-technician">
        <Text style={styles.readOnlyLabel}>Logged by</Text>
        <Text style={styles.readOnlyValue} numberOfLines={1}>
          {technician?.name || '—'}
        </Text>
      </View>

      <DateField
        label="Service date"
        value={date}
        onChange={setDate}
        maximumDate={new Date()}
        testID="form-date"
      />

      <Text style={styles.label}>Service type</Text>
      <View style={styles.chips} testID="form-types">
        {SERVICE_TYPES.map((t) => {
          const selected = type === t;
          return (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.chip, selected ? styles.chipSelected : null]}
              testID={`form-type-${t.replace(/\s+/g, '-')}`}
            >
              <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>{t}</Text>
            </Pressable>
          );
        })}
      </View>

      <Input
        label="Work performed"
        value={workPerformed}
        onChangeText={setWorkPerformed}
        onBlur={() => setTouched(true)}
        placeholder="What was done during this visit?"
        multiline
        numberOfLines={4}
        error={workError}
        testID="form-work"
      />

      <Input
        label="Refrigerant added"
        value={refrigerantAdded}
        onChangeText={setRefrigerantAdded}
        onBlur={() => setTouched(true)}
        placeholder="e.g. 2.4 lbs R-410A"
        error={refrigerantError}
        testID="form-refrigerant"
      />

      <Input
        label="Notes"
        value={notes}
        onChangeText={setNotes}
        placeholder="Readings, leak check, parts, follow-up…"
        multiline
        numberOfLines={3}
        testID="form-notes"
      />

      <View style={styles.actions}>
        <Button title="Cancel" variant="secondary" onPress={onCancel} testID="form-cancel" />
        <Button
          title={isReplacement ? 'Save and install replacement' : 'Save visit'}
          onPress={handleSave}
          disabled={touched && !canSave}
          testID="form-save"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
  context: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: 3,
  },
  contextTitle: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 15 },
  contextMeta: { ...Typography.caption, color: Colors.textSecondary },
  readOnlyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.lg,
    minHeight: 48,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  readOnlyLabel: { ...Typography.captionStrong, color: Colors.textSecondary },
  readOnlyValue: { ...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  label: { ...Typography.captionStrong, color: Colors.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: -Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipSelected: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  chipText: { ...Typography.buttonSmall, color: Colors.textSecondary },
  chipTextSelected: { color: Colors.textInverse },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
});
