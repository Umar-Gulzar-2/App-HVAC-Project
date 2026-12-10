import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import AppHeader from '../../layout/AppHeader';
import Badge from '../../ui/Badge';
import Button from '../../ui/Button';
import EmptyState from '../../ui/EmptyState';
import FactStrip from '../../ui/FactStrip';
import StatPill from '../../ui/StatPill';
import { pluralize } from '../../../utils/format';
import {
  buildCompanyEpaReport,
  deliverReport,
  parsePounds,
  recordsForProject,
  recordsForUnit,
  refrigerantAddedClause,
  reportFileName,
  sortRecordsNewestFirst,
  unitsForProject,
} from '../../../utils/report';

/**
 * History — the administrator's single view of everything technicians logged.
 *
 * Two levels in ONE screen (master → detail):
 *   1. Projects only. Clean list of sites — and the ONE export button.
 *   2. Tap a project → every appliance at that site with its full service
 *      log, grouped by unit and sorted. Read-only.
 *
 * ONE EXPORT, ON THE TOP LEVEL
 * The EPA report used to be a button on every project detail screen, which
 * meant one document per site and no way to hand an inspector the whole
 * business. There is now a single button here, and it produces ONE report
 * covering every site — including sites removed from the catalog, whose logs
 * are retained by design. An inspector asks a business for its records
 * appliance by appliance, not site by site, so a company-wide document is the
 * thing worth handing over. The detail level is for reading.
 *
 * The administrator reads and exports history here. Service records are
 * created by technicians in the field — there is no "new record" action
 * anywhere in the admin workspace.
 */
const UNIT_SORTS = [
  { value: 'recent', label: 'Most recent' },
  { value: 'unitId', label: 'Unit ID' },
  { value: 'model', label: 'Model' },
];

export default function AdminHistory() {
  const router = useRouter();
  const { user } = useAuth();
  const { company, projects, units, records } = useData();

  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [unitSort, setUnitSort] = useState('recent');
  const [expandedRecord, setExpandedRecord] = useState(null);
  const [reportState, setReportState] = useState('idle'); // idle | working | done | error

  /**
   * Sites listed in history = live catalog projects PLUS archived sites.
   *
   * An administrator can permanently delete a project from the catalog, but the
   * service log has to stay readable and exportable — EPA §608 records are kept
   * three years and an inspector asks for them appliance by appliance. Every
   * unit carries its own copy of projectId and projectName, so a deleted site is
   * rebuilt here from the equipment left behind and flagged as removed. The log
   * outlives the catalog entry, which is the whole point.
   */
  const siteList = useMemo(() => {
    const liveIds = new Set(projects.map((p) => p.id));
    const archived = [];
    const seen = new Set();
    units.forEach((u) => {
      if (!u.projectId || liveIds.has(u.projectId) || seen.has(u.projectId)) return;
      seen.add(u.projectId);
      archived.push({
        id: u.projectId,
        name: u.projectName || 'Removed site',
        address: '',
        contact: '',
        status: 'archived',
        removed: true,
      });
    });
    return [...projects, ...archived];
  }, [projects, units]);

  const project = siteList.find((p) => p.id === selectedProjectId) || null;

  /**
   * Every site, with its appliances and records, for the single company-wide
   * export. This list stays in the on-screen order — most recently serviced
   * first — because buildCompanyEpaReport sorts the document by site name
   * itself, so the printed report is stable no matter how the screen is
   * ordered.
   */
  const reportSites = useMemo(() => {
    return siteList.map((p) => {
      const siteUnits = unitsForProject(units, p.id);
      return {
        project: p,
        units: siteUnits,
        records: recordsForProject(records, siteUnits),
      };
    });
  }, [siteList, units, records]);

  // ---- Level 1 data: sites with their activity summary ----
  const projectRows = useMemo(() => {
    return siteList
      .map((p) => {
        const siteUnits = unitsForProject(units, p.id);
        const siteRecords = recordsForProject(records, siteUnits);
        const lastRecord = sortRecordsNewestFirst(siteRecords)[0];
        const added = siteRecords.reduce((sum, r) => sum + parsePounds(r.refrigerantAdded), 0);
        return {
          project: p,
          unitCount: siteUnits.length,
          recordCount: siteRecords.length,
          lastActivity: lastRecord?.date || null,
          lastTime: lastRecord ? Date.parse(lastRecord.date) || 0 : 0,
          refrigerantAdded: added,
        };
      })
      .sort((a, b) => b.lastTime - a.lastTime || a.project.name.localeCompare(b.project.name));
  }, [siteList, units, records]);

  // ---- Level 2 data: units + records for the selected project ----
  const detail = useMemo(() => {
    if (!project) return null;
    const siteUnits = unitsForProject(units, project.id);
    const siteRecords = recordsForProject(records, siteUnits);

    const sortedUnits = [...siteUnits].sort((a, b) => {
      if (unitSort === 'unitId') return a.unitId.localeCompare(b.unitId);
      if (unitSort === 'model') {
        return (
          `${a.manufacturer} ${a.model}`.localeCompare(`${b.manufacturer} ${b.model}`) ||
          a.unitId.localeCompare(b.unitId)
        );
      }
      const aRecords = sortRecordsNewestFirst(recordsForUnit(siteRecords, a));
      const bRecords = sortRecordsNewestFirst(recordsForUnit(siteRecords, b));
      const aTime = aRecords.length ? Date.parse(aRecords[0].date) || 0 : 0;
      const bTime = bRecords.length ? Date.parse(bRecords[0].date) || 0 : 0;
      return bTime - aTime || a.unitId.localeCompare(b.unitId);
    });

    return {
      units: sortedUnits,
      records: sortRecordsNewestFirst(siteRecords),
      totalAdded: siteRecords.reduce((sum, r) => sum + parsePounds(r.refrigerantAdded), 0),
    };
  }, [project, units, records, unitSort]);

  /** One report for the whole business, from the one button on level 1. */
  async function handleDownloadReport() {
    if (!reportSites.length) return;
    setReportState('working');
    try {
      const text = buildCompanyEpaReport({
        company,
        sites: reportSites,
        preparedBy: user?.name,
      });
      await deliverReport(text, reportFileName(company.name, 'txt'), `EPA report — ${company.name}`);
      setReportState('done');
      setTimeout(() => setReportState('idle'), 2500);
    } catch (error) {
      setReportState('error');
      setTimeout(() => setReportState('idle'), 2500);
    }
  }

  // ================= LEVEL 2 — one project =================
  if (project && detail) {
    return (
      <View style={styles.flex} testID="history-detail">
        <ScrollView
          contentContainerStyle={styles.detailScroll}
          showsVerticalScrollIndicator={false}
          testID="history-detail-scroll"
        >
          {/* Back + site identity */}
          <Pressable
            onPress={() => {
              setSelectedProjectId(null);
              setExpandedRecord(null);
            }}
            accessibilityRole="button"
            accessibilityLabel="Back to projects"
            hitSlop={8}
            style={styles.backRow}
            testID="history-back"
          >
            <Ionicons name="chevron-back" size={20} color={Colors.primary} />
            <Text style={styles.backText}>All projects</Text>
          </Pressable>

          <Text style={styles.detailTitle} numberOfLines={2}>
            {project.name}
          </Text>
          <Text style={styles.detailAddress} numberOfLines={2}>
            {project.address || 'Address not on file — removed from catalog'}
          </Text>

          {/* Site summary — facts an inspector asks for first */}
          <View style={styles.summaryRow} testID="history-summary">
            <FactStrip
              items={[
                { value: detail.units.length, label: 'Appliances' },
                { value: detail.records.length, label: 'Service records' },
                { value: `${detail.totalAdded.toFixed(1)}`, label: 'Lbs refrigerant added' },
              ]}
            />
          </View>

          <Badge
            label={
              project.removed
                ? 'Removed from catalog'
                : project.status === 'active'
                  ? 'Active site'
                  : 'Inactive site'
            }
            tone={!project.removed && project.status === 'active' ? 'success' : 'neutral'}
          />

          {/* Sort control */}
          <View style={styles.sortRow}>
            <Text style={styles.sortLabel}>Units sorted by</Text>
            <View style={styles.sortChips}>
              {UNIT_SORTS.map((opt) => {
                const active = unitSort === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setUnitSort(opt.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[styles.sortChip, active ? styles.sortChipActive : null]}
                    testID={`history-sort-${opt.value}`}
                  >
                    <Text style={[styles.sortChipText, active ? styles.sortChipTextActive : null]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Units + their logs */}
          {detail.units.length === 0 ? (
            <EmptyState
              icon="snow-outline"
              title="No appliances at this site"
              message="When a technician installs a unit here, its service history appears in this log."
            />
          ) : (
            detail.units.map((unit) => {
              const unitRecords = sortRecordsNewestFirst(recordsForUnit(detail.records, unit));
              const unitAdded = unitRecords.reduce((sum, r) => sum + parsePounds(r.refrigerantAdded), 0);
              return (
                <View key={unit.id} style={styles.unitBlock} testID={`history-unit-${unit.id}`}>
                  <View style={styles.unitHead}>
                    <View style={styles.unitIcon}>
                      <Ionicons name="snow" size={20} color={Colors.primary} />
                    </View>
                    <View style={styles.unitHeadMain}>
                      <Text style={styles.unitTitle} numberOfLines={1}>
                        {unit.manufacturer} {unit.model}
                      </Text>
                      <Text style={styles.unitId}>{unit.unitId}</Text>
                    </View>
                    <Text style={styles.unitCount}>
                      {unitRecords.length} {unitRecords.length === 1 ? 'visit' : 'visits'}
                    </Text>
                  </View>

                  <View style={styles.factGrid}>
                    <UnitFact label="Serial" value={unit.serialNumber} />
                    <UnitFact label="Refrigerant" value={unit.refrigerant} />
                    <UnitFact label="Full charge" value={unit.fullCharge} />
                    <UnitFact label="Installed" value={unit.installDate} />
                    <UnitFact label="Equipment" value={unit.equipmentType} />
                    <UnitFact label="Added to date" value={`${unitAdded.toFixed(1)} lbs`} />
                  </View>

                  {unitRecords.length === 0 ? (
                    <Text style={styles.noRecords}>No service logged for this appliance yet.</Text>
                  ) : (
                    unitRecords.map((r, i) => {
                      const open = expandedRecord === r.id;
                      return (
                        <Pressable
                          key={r.id}
                          onPress={() => setExpandedRecord(open ? null : r.id)}
                          accessibilityRole="button"
                          accessibilityState={{ expanded: open }}
                          style={[styles.recordRow, i > 0 ? styles.recordDivider : null]}
                          testID={`history-record-${r.id}`}
                        >
                          <View style={styles.recordTop}>
                            <Text style={styles.recordType}>{r.type}</Text>
                            <Text style={styles.recordDate}>{r.date}</Text>
                          </View>
                          <Text style={styles.recordTech}>
                            {r.technician}
                            {refrigerantAddedClause(r)}
                          </Text>
                          <Text style={styles.recordWork} numberOfLines={open ? undefined : 2}>
                            {r.workPerformed}
                          </Text>
                          {open && r.notes ? (
                            <View style={styles.noteBox}>
                              <Text style={styles.noteLabel}>Technician note</Text>
                              <Text style={styles.noteText}>{r.notes}</Text>
                            </View>
                          ) : null}
                          <View style={styles.expandRow}>
                            <Ionicons
                              name={open ? 'chevron-up' : 'chevron-down'}
                              size={15}
                              color={Colors.textTertiary}
                            />
                            <Text style={styles.expandText}>{open ? 'Show less' : 'Full record'}</Text>
                          </View>
                        </Pressable>
                      );
                    })
                  )}
                </View>
              );
            })
          )}

          <View style={styles.bottomGap} />
        </ScrollView>

        {/* Level 2 is for READING. The single export lives on level 1 and
            covers every site, so there is deliberately no button here. */}
      </View>
    );
  }

  // ================= LEVEL 1 — projects only =================
  const archivedCount = projectRows.filter((row) => row.project.removed).length;

  return (
    <View style={styles.flex} testID="history-projects">
      <FlatList
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <AppHeader
            greeting="Service history"
            name="Projects"
            subtitle={`${pluralize(projectRows.length, 'site')}${
              archivedCount ? ` · ${archivedCount} removed` : ''
            } · ${pluralize(records.length, 'record')} logged by your technicians`}
          />
        }
        data={projectRows}
        keyExtractor={(item) => item.project.id}
        renderItem={({ item, index }) => (
          <Pressable
            onPress={() => {
              setSelectedProjectId(item.project.id);
              setExpandedRecord(null);
            }}
            accessibilityRole="button"
            style={[styles.projectRow, index > 0 ? styles.divider : null]}
            testID={`history-project-${item.project.id}`}
          >
            <View style={styles.projectIcon}>
              <Ionicons name="business" size={20} color={Colors.primary} />
            </View>
            <View style={styles.projectMain}>
              <Text style={styles.projectName} numberOfLines={1}>
                {item.project.name}
              </Text>
              <Text style={styles.projectMeta} numberOfLines={1}>
                {item.project.removed
                  ? 'Removed from catalog — service records retained'
                  : item.project.address}
              </Text>
              <View style={styles.projectStats}>
                <StatPill icon="snow-outline" text={pluralize(item.unitCount, 'unit')} />
                <StatPill
                  icon="document-text-outline"
                  text={pluralize(item.recordCount, 'record')}
                />
                {item.lastActivity ? <StatPill icon="time-outline" text={item.lastActivity} /> : null}
                {item.project.removed ? <Badge label="Removed" tone="neutral" /> : null}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.textTertiary} />
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="briefcase-outline"
            title="No projects yet"
            message="Add a commercial project first. Technician service history is organized by site."
            actionLabel="Go to Catalog"
            onAction={() => router.push('/(admin)/projects')}
          />
        }
      />

      {/* THE one export, for the whole business. Hidden when there is nothing
          on file — an EPA report with no sites in it says nothing. */}
      {projectRows.length ? (
        <View style={styles.exportBar} testID="history-export">
          {reportState === 'done' ? (
            <Text style={styles.exportStatus} testID="report-done">
              Report ready
            </Text>
          ) : null}
          {reportState === 'error' ? (
            <Text style={styles.exportStatusError} testID="report-error">
              Could not prepare report
            </Text>
          ) : null}
          <Button
            title={
              reportState === 'working'
                ? 'Preparing report…'
                : `Download EPA report · all ${pluralize(projectRows.length, 'site')}`
            }
            onPress={handleDownloadReport}
            disabled={reportState === 'working'}
            loading={reportState === 'working'}
            testID="download-report"
            style={styles.exportBtn}
          />
        </View>
      ) : null}
    </View>
  );
}

function UnitFact({ label, value }) {
  return (
    <View style={styles.unitFact}>
      <Text style={styles.unitFactLabel}>{label}</Text>
      <Text style={styles.unitFactValue} numberOfLines={1}>
        {value || '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.xl, paddingBottom: Spacing.xl },

  // Level 1 rows
  projectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    minHeight: 92,
  },
  divider: { borderTopWidth: 1, borderTopColor: Colors.border },
  projectIcon: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectMain: { flex: 1 },
  projectName: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 15 },
  projectMeta: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  projectStats: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm },
  // Level 2
  detailScroll: { padding: Spacing.xl, paddingBottom: Spacing.sm },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: Spacing.md },
  backText: { ...Typography.captionStrong, color: Colors.primary },
  detailTitle: { ...Typography.heading, fontSize: 24, lineHeight: 30, color: Colors.textPrimary },
  detailAddress: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: Spacing.lg,
    lineHeight: 19,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sortRow: { marginTop: Spacing.xl, marginBottom: Spacing.md },
  sortLabel: { ...Typography.overline, color: Colors.textSecondary, marginBottom: Spacing.sm },
  sortChips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  sortChip: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: 'center',
  },
  sortChipActive: { backgroundColor: Colors.primary },
  sortChipText: { ...Typography.captionStrong, color: Colors.textSecondary, fontSize: 12 },
  sortChipTextActive: { color: Colors.textInverse },

  unitBlock: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  unitHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  unitIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitHeadMain: { flex: 1 },
  unitTitle: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 15 },
  unitId: { ...Typography.captionStrong, color: Colors.primary, marginTop: 2, letterSpacing: 0.3 },
  unitCount: { ...Typography.caption, color: Colors.textTertiary },

  factGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  unitFact: { width: '46%' },
  unitFactLabel: { ...Typography.overline, color: Colors.textTertiary, fontSize: 10 },
  unitFactValue: { ...Typography.captionStrong, color: Colors.textPrimary, marginTop: 2, fontSize: 12 },

  noRecords: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.lg,
    fontStyle: 'italic',
  },

  recordRow: { paddingTop: Spacing.lg, marginTop: Spacing.lg },
  recordDivider: { borderTopWidth: 1, borderTopColor: Colors.border },
  recordTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  recordType: { ...Typography.bodyStrong, color: Colors.primary, fontSize: 14 },
  recordDate: { ...Typography.caption, color: Colors.textTertiary },
  recordTech: { ...Typography.caption, color: Colors.textSecondary, marginTop: 3 },
  recordWork: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    lineHeight: 20,
    marginTop: Spacing.sm,
  },
  noteBox: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  noteLabel: { ...Typography.overline, color: Colors.textSecondary, fontSize: 10 },
  noteText: { ...Typography.caption, color: Colors.textPrimary, marginTop: 4, lineHeight: 18 },
  expandRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.sm },
  expandText: { ...Typography.captionStrong, color: Colors.textTertiary, fontSize: 11 },

  bottomGap: { height: Spacing.xxl },
  exportBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  exportStatus: { ...Typography.captionStrong, color: Colors.success },
  exportStatusError: { ...Typography.captionStrong, color: Colors.danger },
  exportBtn: { flex: 1 },
});
