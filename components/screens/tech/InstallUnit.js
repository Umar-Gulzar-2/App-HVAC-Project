import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import { REFRIGERANT_TYPES } from '../../../constants/mockData';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import { formatDate } from '../../../utils/format';
import { INSTALL_RECORD_TYPE } from '../../../utils/report';
import { technicianAttribution } from '../../../utils/technicians';
import Button from '../../ui/Button';
import DateField from '../../ui/DateField';
import Input from '../../ui/Input';
import SelectField from '../../ui/SelectField';

/**
 * Install a Unit — TECHNICIAN flow (first-time installation).
 *
 * On the job, the technician picks the job site, picks the AC model from the
 * catalog the administrator maintains, then enters the serial number, install
 * date, refrigerant and full charge. A permanent unique unit ID is assigned
 * automatically — the technician never types one.
 *
 * FORM SHAPE
 * The two catalogs (projects, AC models) are dropdown fields that open a bottom
 * sheet: each is a single choice from a list that grows over time, and a sheet
 * keeps the two lines an AC model needs — "Carrier 38MURA" over "Split System ·
 * 3 tons" — readable, where the old list of tall rows pushed the rest of the
 * form off the screen and chips would flatten it to one line. Refrigerant stays
 * a chip row because it is a fixed four-item enum: every option visible at once,
 * one tap, nothing opens.
 *
 * The install date opens the platform calendar rather than a text box. A typed
 * date is how "11/7", "Nov 7th" and "last tuesday" end up in a record that an
 * EPA inspector reads; a picker stores one real date in one format. It opens on
 * today because an installation is normally logged on the day it happens, and it
 * cannot be set in the future — an install date that has not happened yet is a
 * mistake, not a plan. Past dates stay open so older units can be added to the
 * register.
 *
 * There is no headline or intro paragraph here: the stack header already titles
 * the screen "Install a Unit", and the field labels say what each field is.
 *
 * Arriving from a REPLACEMENT visit the site comes in as ?project=<id> and is
 * pre-selected, but only if the administrator still keeps it active — a param is
 * not trusted over the catalog.
 *
 * Saving writes TWO things: the appliance in the shared register, and its
 * commissioning entry in the service log, so the unit's history starts on the day
 * it was installed rather than the first time it needed a repair.
 */
export default function InstallUnit() {
  const router = useRouter();
  // A replacement visit arrives here with the site already known, so the
  // technician does not pick the same job site twice in one job.
  const { project: projectParam } = useLocalSearchParams();
  const { projects, models, units, technicians, addUnit, addRecord } = useData();
  const { user } = useAuth();
  const attribution = technicianAttribution(technicians, user);

  const activeProjects = useMemo(() => projects.filter((p) => p.status === 'active'), [projects]);
  const activeModels = useMemo(() => models.filter((m) => m.status === 'active'), [models]);

  const [projectId, setProjectId] = useState(() => {
    const requested = activeProjects.find((p) => p.id === projectParam);
    return (requested || activeProjects[0])?.id || '';
  });
  const [modelId, setModelId] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  // Pre-filled with today: the common case is logging the install on the day it
  // happened, and a filled field can be checked at a glance where an empty one
  // has to be remembered.
  const [installDate, setInstallDate] = useState(() => new Date());
  const [refrigerant, setRefrigerant] = useState(REFRIGERANT_TYPES[0] || 'R-410A');
  const [fullCharge, setFullCharge] = useState('');

  const today = useMemo(() => new Date(), []);

  const project = activeProjects.find((p) => p.id === projectId);
  const model = activeModels.find((m) => m.id === modelId);

  const projectOptions = activeProjects.map((p) => ({
    value: p.id,
    title: p.name,
    subtitle: p.address,
  }));

  const modelOptions = activeModels.map((m) => ({
    value: m.id,
    title: `${m.manufacturer} ${m.model}`,
    subtitle: `${m.equipmentType} · ${m.capacity}`,
  }));

  const nextNumber = units.length + 1;
  const assignedId = `HVAC-${new Date().getFullYear()}-${String(nextNumber).padStart(4, '0')}`;

  const valid =
    Boolean(projectId) && Boolean(modelId) && serialNumber.trim().length > 2 && fullCharge.trim().length > 0;

  const handleSave = () => {
    if (!valid) return;
    addUnit({
      unitId: assignedId,
      projectId,
      projectName: project?.name || '',
      modelId,
      manufacturer: model?.manufacturer || '',
      model: model?.model || '',
      equipmentType: model?.equipmentType || '',
      serialNumber: serialNumber.trim(),
      // Stored in the same "Mar 15, 2024" form the rest of the ledger uses, so
      // the unit record, the history screen and the EPA report all read it the
      // same way. Built from local date parts, never toISOString(), which would
      // shift the day for anyone not on GMT.
      installDate: formatDate(installDate),
      refrigerant,
      fullCharge: fullCharge.trim(),
    });

    /**
     * The installation is the first entry in this appliance's history.
     *
     * Registering a unit used to leave it with an install date and an empty log,
     * which meant a brand-new machine looked like one nobody had ever been to —
     * and a screen that lists appliances by their history had nothing to list.
     * Commissioning is real work by a named technician on a dated day, so it is
     * recorded like any other visit, with two differences that keep the EPA
     * report honest: the type is `Installation`, which the report excludes from
     * its service log and totals (the register block already prints the install
     * date), and no refrigerant quantity is claimed, because a factory charge
     * shipping with the unit is not refrigerant added during servicing.
     *
     * The author comes from the signed-in session, never from a field.
     */
    addRecord({
      unitId: assignedId,
      projectId,
      projectName: project?.name || '',
      type: INSTALL_RECORD_TYPE,
      date: formatDate(installDate),
      technician: attribution.name,
      technicianId: attribution.id,
      workPerformed: `First-time installation — ${model?.manufacturer || ''} ${
        model?.model || ''
      } set and commissioned. Registered as ${assignedId}.`,
      refrigerantAdded: '—',
      notes: `Nameplate charge ${fullCharge.trim()} ${refrigerant}. Recorded on the appliance, not added during a service visit.`,
    });

    // The commissioning entry tops the shared feed, so the feed is the
    // confirmation: the new appliance and its installation record, in place.
    router.replace('/(tech)/records');
  };

  return (
    <View style={styles.flex} testID="install-unit">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SelectField
          label="Project"
          value={projectId}
          options={projectOptions}
          onSelect={setProjectId}
          placeholder="Choose the job site"
          icon="business-outline"
          emptyText="No active projects in the catalog"
          testID="install-project"
        />

        <SelectField
          label="AC model"
          value={modelId}
          options={modelOptions}
          onSelect={setModelId}
          placeholder="Choose from the company catalog"
          icon="snow-outline"
          emptyText="No active AC models in the catalog"
          testID="install-model"
        />

        <Input
          label="Serial number"
          value={serialNumber}
          onChangeText={setSerialNumber}
          placeholder="e.g. SN-CAR-8841207"
          autoCapitalize="characters"
          testID="install-serial"
        />

        <DateField
          label="Install date"
          value={installDate}
          onChange={setInstallDate}
          maximumDate={today}
          testID="install-date"
        />

        <Text style={styles.fieldLabel}>Refrigerant</Text>
        <View style={styles.chips}>
          {REFRIGERANT_TYPES.map((r) => {
            const selected = refrigerant === r;
            return (
              <Pressable
                key={r}
                onPress={() => setRefrigerant(r)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[styles.chip, selected ? styles.chipSelected : null]}
                testID={`install-ref-${r}`}
              >
                <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>{r}</Text>
              </Pressable>
            );
          })}
        </View>

        <Input
          label="Full charge"
          value={fullCharge}
          onChangeText={setFullCharge}
          placeholder="e.g. 18.5 lbs"
          testID="install-charge"
        />

        <View style={styles.idBanner} testID="assigned-id">
          <Ionicons name="pricetag" size={20} color={Colors.accentDark} />
          <View style={styles.idMain}>
            <Text style={styles.idLabel}>Unit ID</Text>
            <Text style={styles.idValue}>{assignedId}</Text>
          </View>
        </View>

        <View style={styles.footerGap} />
      </ScrollView>

      <View style={styles.saveBar}>
        <Button
          title="Complete installation"
          onPress={handleSave}
          disabled={!valid}
          testID="install-save"
          style={styles.saveBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingTop: Spacing.xl, paddingBottom: Spacing.sm },
  fieldLabel: {
    ...Typography.captionStrong,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  chipText: { ...Typography.buttonSmall, color: Colors.textSecondary },
  chipTextSelected: { color: Colors.textInverse },
  idBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.lg,
    marginTop: Spacing.sm,
  },
  idMain: { flex: 1 },
  idLabel: { ...Typography.caption, color: Colors.textSecondary },
  idValue: {
    ...Typography.bodyStrong,
    color: Colors.accentDark,
    fontSize: 15,
    marginTop: 2,
    letterSpacing: 0.4,
  },
  footerGap: { height: Spacing.xxl },
  saveBar: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveBtn: { width: '100%' },
});
