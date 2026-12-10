import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Radius, Spacing } from '../../../constants/theme';
import { recordTypeStyle } from '../../../constants/recordTypes';
import { useData } from '../../../context/DataContext';
import AppHeader from '../../layout/AppHeader';
import DrillRow from '../../ui/DrillRow';
import EmptyState from '../../ui/EmptyState';
import Fab from '../../ui/Fab';
import FactStrip from '../../ui/FactStrip';
import FilterChips from '../../ui/FilterChips';
import SearchBar from '../../ui/SearchBar';

/**
 * Technician Records — every visit the company has logged, newest first.
 *
 * A FEED, NOT A LEDGER, AND NOT A WALL OF TYPE
 * This is the team's activity feed: a chronological stream of events, each one
 * about an appliance. The old rows were three stacked lines of grey text —
 * type and unit, site and date, technician and refrigerant clause — with no
 * leading cue, no trailing fact and nothing to say a tap leads anywhere. That
 * is the anatomy that read as clutter. The feed now uses the app's drill-in
 * row, the same shape as the log-a-visit pickers:
 *
 *   • a TYPE-CODED TILE leads the row. Material 3 asks a leading icon to be "a
 *     quick visual cue that relates to the item's label text, helping people
 *     scan the list" — here the glyph and its colour repeat the record type, so
 *     a screen of eight rows reads as two repairs and four commissions before
 *     a single word is read;
 *   • the TITLE is the event and the machine it happened to — "Maintenance —
 *     HVAC-2026-0001" — because on an activity feed what happened is the
 *     primary fact, the way a banking feed leads with the transaction;
 *   • the SUBTITLE is where and by whom — site and technician — so the log
 *     stays honest about whose work it shows without a third line;
 *   • ONE PILL carries the date, which is exactly the "price, count, or date"
 *     Material 3 reserves for trailing text. The refrigerant clause left the
 *     row: it is detail, and detail belongs on the appliance's own timeline and
 *     in the administrator's history, not on every row of a feed. A row carries
 *     the fewest facts that still answer what, where, who and when;
 *   • the CHEVRON says the row opens the appliance and its full history.
 *
 * HONEST ABOUT WHOSE WORK IT IS
 * The screen is headed "Service history / All visits" and never "My work": it
 * lists every technician's visits, so it says so, and each row names the
 * technician who did the work.
 *
 * HEADLINE NUMBERS, DERIVED FROM WHAT IS ON SCREEN
 * The fact strip under the header — visits, appliances touched, job sites — is
 * the same vocabulary as the administrator's site summary and the log-a-visit
 * site card, and it follows the current view: narrow the feed and the numbers
 * narrow with it, so they always describe what is actually listed.
 *
 * FILTER CHIPS COME FROM THE DATA, WITH COUNTS THAT HOLD STILL
 * Only types that actually appear in the log are offered, so no chip can be a
 * filter that matches nothing — commissioning entries written by the install
 * flow DO appear here and get a chip, while a type nobody has ever logged
 * (Replacement, in the seed data) gets none. The shared chips carry each type's
 * count, and the counts describe the whole set rather than the current view, so
 * tapping a chip never relabels its neighbours.
 *
 * A ROW THAT CANNOT OPEN SOMETHING SAYS SO
 * Records are append-only evidence and outlive the appliance: a unit can leave
 * the register while its history stays on file. Such a row keeps its place in
 * the feed but drops the chevron and the tap — a disclosure indicator on a row
 * that goes nowhere is a broken promise.
 */


// Chip values ride in testIDs, so they carry no spaces; labels stay human.
const slug = (type) => String(type).replace(/\s+/g, '-');

export default function TechRecords() {
  const router = useRouter();
  const { records, units } = useData();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // Newest first, so the log reads the way an inspector reads it.
  const sorted = useMemo(
    () =>
      [...records].sort(
        (a, b) => Date.parse(b.date) - Date.parse(a.date) || String(b.id).localeCompare(String(a.id))
      ),
    [records]
  );

  const unitByAssignedId = useMemo(() => {
    const map = new Map();
    units.forEach((u) => map.set(u.unitId, u));
    return map;
  }, [units]);

  const q = query.trim().toLowerCase();
  const matchesQuery = (r) =>
    !q ||
    String(r.unitId || '').toLowerCase().includes(q) ||
    String(r.projectName || '').toLowerCase().includes(q) ||
    String(r.technician || '').toLowerCase().includes(q) ||
    String(r.type || '').toLowerCase().includes(q);

  // Search narrows first; the chip counts describe that searched set and then
  // hold still while chips switch, so a count is never a mirror of itself.
  const searched = useMemo(() => sorted.filter(matchesQuery), [sorted, q]); // eslint-disable-line react-hooks/exhaustive-deps

  const typeCounts = useMemo(() => {
    const counts = { all: searched.length };
    searched.forEach((r) => {
      const key = slug(r.type);
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [searched]);

  const filters = useMemo(() => {
    const seen = [];
    searched.forEach((r) => {
      const key = slug(r.type);
      if (r.type && !seen.some((f) => f.value === key)) seen.push({ value: key, label: r.type });
    });
    return [{ value: 'all', label: 'All' }, ...seen];
  }, [searched]);

  const shown = searched.filter((r) => typeFilter === 'all' || slug(r.type) === typeFilter);

  // Headline numbers for whatever the view currently holds.
  const summary = useMemo(() => {
    const unitIds = new Set();
    const projectIds = new Set();
    shown.forEach((r) => {
      if (r.unitId) unitIds.add(r.unitId);
      if (r.projectId) projectIds.add(r.projectId);
    });
    return { visits: shown.length, units: unitIds.size, sites: projectIds.size };
  }, [shown]);

  const filtering = Boolean(q) || typeFilter !== 'all';

  const openRecord = (record) => {
    const unit = unitByAssignedId.get(record.unitId);
    if (unit) router.push(`/unit/${unit.id}`);
  };

  return (
    <View style={styles.flex} testID="tech-records">
      <FlatList
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <AppHeader
              greeting="Service history"
              name="All visits"
              subtitle="Every visit the team has logged, newest first"
            />
            <View style={styles.summary} testID="records-summary">
              <FactStrip
                tone="teal"
                items={[
                  { value: summary.visits, label: 'Visits logged' },
                  { value: summary.units, label: 'Appliances' },
                  { value: summary.sites, label: 'Job sites' },
                ]}
              />
            </View>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Search unit, project, technician…"
              testID="records-search"
            />
            <FilterChips
              filters={filters}
              value={typeFilter}
              counts={typeCounts}
              onChange={setTypeFilter}
              testID="filter"
            />
          </>
        }
        data={shown}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => {
          const unit = unitByAssignedId.get(item.unitId);
          const kind = recordTypeStyle(item.type);
          return (
            <DrillRow
              first={index === 0}
              icon={kind.icon}
              tone={kind.tone}
              title={`${item.type} — ${item.unitId}`}
              subtitle={`${item.projectName} · ${item.technician}`}
              pills={[{ icon: 'time-outline', text: item.date, testID: `record-${item.id}-date` }]}
              onPress={unit ? () => openRecord(item) : undefined}
              chevron={Boolean(unit)}
              accessibilityLabel={`${item.type} on ${item.unitId} at ${item.projectName}, ${item.date}, by ${item.technician}`}
              testID={`record-${item.id}`}
            />
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="No visits recorded yet"
            message={
              filtering
                ? 'No visits match this search. Try clearing the filters.'
                : 'When anyone on the team logs a service visit, it appears here.'
            }
            actionLabel={filtering ? undefined : 'Log a service visit'}
            onAction={filtering ? undefined : () => router.push('/service/new')}
            testID="records-empty"
          />
        }
      />
      <Fab label="Log a visit" onPress={() => router.push('/service/new')} testID="fab-record" />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.xl, paddingBottom: 120 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
});
