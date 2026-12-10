import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import { formatDate, pluralize } from '../../../utils/format';
import { lastVisitFor, recordsForUnit, sortRecordsNewestFirst } from '../../../utils/report';
import { technicianAttribution } from '../../../utils/technicians';
import Badge from '../../ui/Badge';
import Button from '../../ui/Button';
import EmptyState from '../../ui/EmptyState';
import HeroCard from '../../ui/HeroCard';
import SectionHeader from '../../ui/SectionHeader';
import Sheet from '../../ui/Sheet';
import TimelineItem from '../../ui/TimelineItem';
import ServiceRecordForm from '../../forms/ServiceRecordForm';

/**
 * Unit Details — one appliance, its whole service history, and the visit log.
 *
 * NO SILENT FALLBACK
 * This screen used to resolve the unit with `units.find(...) || units[0]`, so an
 * unknown or stale id quietly displayed the FIRST appliance in the register as
 * though it were the one asked for. On a screen where the next tap writes a legal
 * service record, showing the wrong appliance is how a visit gets filed against
 * equipment that was never touched. An id that does not resolve now says so.
 *
 * DERIVED, NOT STORED
 * Last visit and visit count come from the log through the same helpers the rest
 * of the app uses. The unit row used to carry its own stored `lastService` and
 * `serviceCount`, and one seeded appliance claimed a service date while having no
 * records at all — a contradiction that printed into the EPA report. Logging a
 * visit does not rewrite the unit row, so a stored copy could only drift.
 *
 * The history holds every entry, commissioning included, because a technician
 * standing at the machine wants to know when it was installed and who set it.
 * `lastVisitFor` therefore answers "when was anyone last here?" — the EPA report
 * asks a different question ("when was this last SERVICED?") and answers it with
 * `lastServiceFor`, which excludes the commissioning entry.
 *
 * HISTORY IS SHARED
 * Every technician's visits on this appliance are shown, newest first, each
 * naming who did the work. A technician arriving at a rooftop needs the last
 * visit by whoever made it, not just their own.
 *
 * ONLY A TECHNICIAN LOGS
 * The administrator reads history and exports it; the log button renders for a
 * signed-in technician. The visit is written from here rather than from a
 * standalone form, so a record always has an appliance, a site and an author.
 */
export default function UnitDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isTechnician, user } = useAuth();
  const { units, projects, records, technicians, addRecord } = useData();

  const [logging, setLogging] = useState(false);

  const unit = units.find((u) => u.id === id) || null;

  const history = useMemo(
    () => (unit ? sortRecordsNewestFirst(recordsForUnit(records, unit)) : []),
    [unit, records]
  );

  const project = useMemo(
    () => (unit ? projects.find((p) => p.id === unit.projectId) || null : null),
    [unit, projects]
  );

  const attribution = useMemo(
    () => technicianAttribution(technicians, user),
    [technicians, user]
  );

  if (!unit) {
    return (
      <View style={styles.flex} testID="unit-not-found">
        <View style={styles.notFoundWrap}>
          <EmptyState
            icon="alert-circle-outline"
            title="Appliance not found"
            message="This unit is no longer in the register. Nothing was changed and no visit was logged."
            actionLabel="Back to home"
            onAction={() => router.replace('/(tech)')}
            testID="unit-missing"
          />
        </View>
      </View>
    );
  }

  const saveVisit = (data, options) => {
    addRecord({
      // The register's permanent id — the same string the EPA report joins on.
      unitId: unit.unitId,
      projectId: unit.projectId,
      projectName: unit.projectName,
      type: data.type,
      date: formatDate(data.date),
      technician: attribution.name,
      technicianId: attribution.id,
      workPerformed: data.workPerformed,
      refrigerantAdded: data.refrigerantAdded,
      notes: data.notes,
    });
    setLogging(false);
    // A replacement is logged against the unit coming out of service; the new
    // appliance still has to be registered, with this site already chosen.
    if (options?.thenInstall) {
      router.push(`/install-unit?project=${unit.projectId}`);
    }
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} testID="unit-details">
      <HeroCard tone="teal" testID="unit-hero">
        <View style={styles.headerTop}>
          <View style={styles.headerMain}>
            <Text style={styles.unitTitle} numberOfLines={2}>
              {unit.manufacturer} {unit.model}
            </Text>
            <Text style={styles.unitSub} numberOfLines={1}>
              {unit.unitId} · {unit.equipmentType}
            </Text>
          </View>
          <Badge
            label={unit.status === 'active' ? 'Active' : 'Inactive'}
            tone={unit.status === 'active' ? 'success' : 'neutral'}
          />
        </View>
        <View style={styles.facts}>
          <Fact label="Project" value={unit.projectName} />
          <Fact label="Serial number" value={unit.serialNumber} />
          <Fact label="Installed" value={unit.installDate} />
          <Fact label="Refrigerant" value={unit.refrigerant} />
          <Fact label="Full charge" value={unit.fullCharge} />
          <Fact label="Last visit" value={lastVisitFor(records, unit)} />
        </View>
      </HeroCard>

      {isTechnician ? (
        <Button
          title="Log a service visit"
          onPress={() => setLogging(true)}
          testID="unit-log-service"
        />
      ) : null}

      <SectionHeader
        title={`SERVICE HISTORY (${pluralize(history.length, 'visit')})`}
        testID="unit-history-header"
      />
      {history.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="No history yet"
          message="This appliance has no log entry — not even its installation, which means it was registered before installs were recorded. Visits logged from here appear in date order, from every technician."
          testID="unit-history-empty"
        />
      ) : (
        history.map((r, i) => (
          <TimelineItem
            key={r.id}
            record={r}
            last={i === history.length - 1}
            testID={`history-${r.id}`}
          />
        ))
      )}

      <Sheet
        visible={logging}
        title="Log a service visit"
        onClose={() => setLogging(false)}
        testID="unit-log-sheet"
      >
        <ServiceRecordForm
          unit={unit}
          project={project}
          technician={attribution}
          onSubmit={saveVisit}
          onCancel={() => setLogging(false)}
        />
      </Sheet>
    </ScrollView>
  );
}

function Fact({ label, value }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue} numberOfLines={2}>
        {value || '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxxxl },
  notFoundWrap: { flex: 1, justifyContent: 'center', padding: Spacing.xl },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  headerMain: { flex: 1 },
  unitTitle: { ...Typography.heading, color: Colors.textInverse },
  unitSub: { ...Typography.bodySmall, color: Colors.textInverseSecondary, marginTop: 4 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  fact: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  factLabel: {
    ...Typography.overline,
    color: Colors.textInverseSecondary,
    fontSize: 10,
    marginBottom: 4,
  },
  factValue: { ...Typography.bodyStrong, color: Colors.textInverse, fontSize: 14 },
});
