import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, TileColors, Typography } from '../../../constants/theme';
import { useData } from '../../../context/DataContext';
import { pluralize } from '../../../utils/format';
import {
  unitsForProject,
  recordsForProject,
  recordsForUnit,
  sortRecordsNewestFirst,
  INSTALL_RECORD_TYPE,
} from '../../../utils/report';
import DrillRow from '../../ui/DrillRow';
import EmptyState from '../../ui/EmptyState';
import FactStrip from '../../ui/FactStrip';
import SearchBar from '../../ui/SearchBar';
import SectionHeader from '../../ui/SectionHeader';

/**
 * Log a Service Visit — choose the site, then the appliance, then log.
 *
 * WHY A TECHNICIAN PICKS A SITE BEFORE A UNIT
 * A service visit happens at a place. Every appliance the company has installed
 * shares one flat register, and on a phone that list is long, mixed across sites,
 * and easy to pick the wrong row from — the wrong unit means the visit is filed
 * against somebody else's equipment and the site's EPA log is short a record. So
 * the flow narrows first: the job sites the administrator maintains, then only the
 * appliances installed at the chosen site, by any technician.
 *
 * HOW THE TWO LISTS ARE BUILT
 * Both levels are DRILL-IN rows (`DrillRow`): a leading tile, a name, one
 * supporting line, compact fact pills and a chevron. That is the shape the rest of
 * the app already uses for tapping through to a detail screen — the
 * administrator's Service history and the technician's Units list — and it is not
 * the shape of a ledger row, which is text-first with right-aligned numbers and an
 * overflow menu. Using the ledger row here put three lines of text against a
 * two-value trailing column with nothing to say the row opens anything, which read
 * as a wall of grey type. Material 3 asks a leading icon to be "a quick visual cue
 * that relates to the item's label text, helping people scan the list" and reserves
 * trailing text for "a price, count, or date" — the tile and the pills do exactly
 * those two jobs, and the chevron is the disclosure indicator that says "this
 * pushes a screen" before anyone taps.
 *
 * The facts a technician needs are ON the row, not behind it: address on the site
 * row, unit ID and serial on the appliance row, and when it was last touched. The
 * apps field technicians rate highest are the ones where you never open a record
 * to learn where you are going or which machine you are looking at — Housecall Pro
 * keeps make, model, serial and the last service date on the equipment item itself.
 *
 * Each row carries the FEWEST facts that still answer the question. A site row
 * needs "is there anything to log here?" — appliances and visits. An appliance row
 * needs "is this the machine I am standing in front of, and when was it last
 * touched?" — so it shows the recency and nothing else; the visit count is one tap
 * away on the appliance's own screen. Two pills on a 360dp phone wrapped to a
 * second line and broke the constant row height the list depends on.
 *
 * TWO LEVELS IN ONE SCREEN, like the administrator's Service history: a back row
 * returns to the sites without leaving the flow, and the native header keeps the
 * title so the screen does not repeat it.
 *
 * SEARCH IS BY SERIAL NUMBER FIRST
 * The serial number is what is printed on the nameplate the technician is
 * standing in front of, so it leads the search, with the assigned unit ID and the
 * make and model behind it. Only this level gets a search: there are a handful of
 * job sites and dozens of appliances, and a control that is useful on one list is
 * clutter on the other.
 *
 * AN APPLIANCE WITH NO LOG ENTRY IS NOT OFFERED
 * A row here is a promise that the machine has a history to add to. Installing a
 * unit now writes its commissioning entry, so a properly registered appliance
 * always has at least one and always appears; the only units that can be missing
 * are ones registered before installs were recorded, and the screen says so in
 * words rather than leaving someone to wonder where a unit went. Those stay
 * reachable from the Units tab, where every registered appliance is listed.
 *
 * The visit itself is logged on the unit's own screen, never here: that is where
 * the appliance's full history is on display, so the person logging can see the
 * last visit before writing the next one, and a record can never be created
 * without an appliance attached to it.
 */
export default function LogService() {
  const router = useRouter();
  const { projects, units, records } = useData();

  const [projectId, setProjectId] = useState(null);
  const [query, setQuery] = useState('');

  // Only sites the administrator keeps active accept new visits. A deactivated
  // site stays readable in history; it just cannot be logged against.
  const activeProjects = useMemo(
    () => projects.filter((p) => p.status === 'active'),
    [projects]
  );
  const inactiveCount = projects.length - activeProjects.length;

  /**
   * One site's numbers, computed once per row. `recordsForProject` joins through
   * the SITE'S units — handing it the whole register would print every site's
   * visits on every row.
   */
  const siteNumbers = (project) => {
    const siteUnits = unitsForProject(units, project.id);
    const siteRecords = recordsForProject(records, siteUnits);
    const loggable = siteUnits.filter((u) => recordsForUnit(siteRecords, u).length > 0);
    return { siteUnits, siteRecords, loggable };
  };

  const project = activeProjects.find((p) => p.id === projectId) || null;
  const site = project ? siteNumbers(project) : null;

  const q = query.trim().toLowerCase();
  const shownUnits = (site?.loggable || []).filter(
    (u) =>
      !q ||
      String(u.serialNumber || '').toLowerCase().includes(q) ||
      String(u.unitId || '').toLowerCase().includes(q) ||
      `${u.manufacturer} ${u.model}`.toLowerCase().includes(q)
  );
  const heldBackCount = site ? site.siteUnits.length - site.loggable.length : 0;

  const openUnit = (unit) => router.push(`/unit/${unit.id}`);
  const backToSites = () => {
    setProjectId(null);
    setQuery('');
  };

  /**
   * The newest entry, and whether it is the commissioning. An appliance that has
   * only been installed must not read as one that has been serviced, so the pill
   * says "Installed <date>" rather than "Last visit <date>".
   */
  const recencyPill = (visits) => {
    const newest = visits[0];
    if (!newest) return null;
    return newest.type === INSTALL_RECORD_TYPE
      ? { icon: 'build-outline', text: `Installed ${newest.date}` }
      : { icon: 'time-outline', text: `Last visit ${newest.date}` };
  };

  // ---------------- Level 2 — appliances at the chosen site ----------------
  if (project) {
    const noAppliances = site.siteUnits.length === 0;
    const noneLoggable = !noAppliances && site.loggable.length === 0;

    return (
      <View style={styles.flex} testID="log-service-units">
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={backToSites}
            accessibilityRole="button"
            accessibilityLabel="Back to job sites"
            hitSlop={8}
            style={styles.backRow}
            testID="log-back"
          >
            <Ionicons name="chevron-back" size={20} color={Colors.accentDark} />
            <Text style={styles.backText}>All job sites</Text>
          </Pressable>

          {/* The site you are standing in: identity, who to ask for, how much
              history it holds. One bordered block, so it reads as a header and
              not as three more loose lines above the list. */}
          <View style={styles.siteCard} testID="log-site-card">
            <View style={styles.siteTop}>
              <View style={styles.siteTile}>
                <Ionicons name="business" size={22} color={TileColors.teal.fg} />
              </View>
              <View style={styles.siteMain}>
                <Text style={styles.siteName} numberOfLines={2}>
                  {project.name}
                </Text>
                <Text style={styles.siteAddress} numberOfLines={2}>
                  {project.address}
                </Text>
              </View>
            </View>

            {project.contact ? (
              <View style={styles.siteContact} testID="log-site-contact">
                <Ionicons name="person-outline" size={14} color={Colors.textTertiary} />
                <Text style={styles.siteContactText} numberOfLines={1}>
                  Site contact · {project.contact}
                </Text>
              </View>
            ) : null}

            <View style={styles.siteSummary}>
              <FactStrip
                tone="teal"
                testID="log-site-summary"
                items={[
                  { value: site.loggable.length, label: 'Appliances' },
                  { value: site.siteRecords.length, label: 'Visits logged' },
                ]}
              />
            </View>
          </View>

          <View style={styles.searchWrap}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Search serial number, unit ID or model…"
              testID="log-unit-search"
            />
          </View>

          {shownUnits.length === 0 ? (
            <EmptyState
              icon="snow-outline"
              title={
                noAppliances
                  ? 'No appliances at this site yet'
                  : noneLoggable
                    ? 'No appliance here has a log yet'
                    : 'No appliance matches'
              }
              message={
                noAppliances
                  ? 'Register the first unit installed here and it joins the company register, with its installation recorded in its history.'
                  : noneLoggable
                    ? `${pluralize(heldBackCount, 'appliance')} registered here before installations were recorded, so there is no log to add to. Open it from the Units tab to log a visit.`
                    : 'Nothing at this site matches that search. Try the serial number on the nameplate.'
              }
              actionLabel={noAppliances && !q ? 'Install a unit' : undefined}
              onAction={
                noAppliances && !q
                  ? () => router.push(`/install-unit?project=${project.id}`)
                  : undefined
              }
              testID="log-units-empty"
            />
          ) : (
            <>
              {/* A bare numeral, the way the Catalog and Team headers count —
                  "APPLIANCES (2 appliances)" would only repeat the noun. */}
              <SectionHeader first title={`APPLIANCES (${shownUnits.length})`} testID="log-units-header" />
              <View testID="log-units-group">
                {shownUnits.map((u, i) => {
                  const visits = sortRecordsNewestFirst(recordsForUnit(site.siteRecords, u));
                  return (
                    <DrillRow
                      key={u.id}
                      first={i === 0}
                      icon="snow"
                      tone="teal"
                      title={`${u.manufacturer} ${u.model}`}
                      subtitle={`${u.unitId} · Serial ${u.serialNumber}`}
                      // ONE pill: when this machine was last touched, and whether
                      // that was a service visit or the day it was installed. The
                      // visit count is on the appliance's own screen and in the site
                      // summary above — a second pill here wrapped to two lines on a
                      // 360dp phone and made every row taller than the one before.
                      pills={[recencyPill(visits)].filter(Boolean)}
                      onPress={() => openUnit(u)}
                      testID={`log-unit-${u.id}`}
                      accessibilityLabel={`${u.manufacturer} ${u.model}, unit ${u.unitId}, serial ${u.serialNumber}, ${pluralize(visits.length, 'log entry')}`}
                    />
                  );
                })}
              </View>
            </>
          )}

          {heldBackCount > 0 && shownUnits.length > 0 ? (
            <View style={styles.note} testID="log-units-held-back">
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={Colors.textSecondary}
              />
              <Text style={styles.noteText}>
                {pluralize(heldBackCount, 'appliance')} at this site {heldBackCount === 1 ? 'is' : 'are'} not
                listed — no log entry yet. {heldBackCount === 1 ? 'It appears' : 'They appear'} here once a
                visit or an installation is recorded against {heldBackCount === 1 ? 'it' : 'them'}.
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </View>
    );
  }

  // ---------------- Level 1 — the job sites ----------------
  return (
    <View style={styles.flex} testID="log-service-projects">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {activeProjects.length === 0 ? (
          <EmptyState
            icon="business-outline"
            title="No job sites yet"
            message="Your administrator adds commercial projects. Once one is active it appears here and you can log visits against its appliances."
            testID="log-projects-empty"
          />
        ) : (
          <>
            <SectionHeader first title={`JOB SITES (${activeProjects.length})`} testID="log-projects-header" />
            <View testID="log-projects-group">
              {activeProjects.map((p, i) => {
                const { loggable, siteRecords } = siteNumbers(p);
                return (
                  <DrillRow
                    key={p.id}
                    first={i === 0}
                    icon="business"
                    tone="teal"
                    title={p.name}
                    subtitle={p.address}
                    pills={[
                      { icon: 'snow-outline', text: pluralize(loggable.length, 'appliance') },
                      { icon: 'document-text-outline', text: pluralize(siteRecords.length, 'visit') },
                    ]}
                    onPress={() => setProjectId(p.id)}
                    testID={`log-project-${p.id}`}
                    accessibilityLabel={`${p.name}, ${p.address}, ${pluralize(loggable.length, 'appliance')}, ${pluralize(siteRecords.length, 'visit')}`}
                  />
                );
              })}
            </View>

            {inactiveCount > 0 ? (
              <View style={styles.note} testID="log-sites-inactive-note">
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={Colors.textSecondary}
                />
                <Text style={styles.noteText}>
                  {pluralize(inactiveCount, 'job site')} {inactiveCount === 1 ? 'is' : 'are'} inactive, so{' '}
                  {inactiveCount === 1 ? 'it' : 'they'} cannot be logged against. The history stays
                  readable under Records.
                </Text>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxxxl },

  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    minHeight: 44,
    alignSelf: 'flex-start',
    marginRight: -Spacing.sm,
    marginBottom: Spacing.sm,
  },
  backText: { ...Typography.captionStrong, color: Colors.accentDark },

  // Site header — one bordered block: identity, contact, then the two numbers
  siteCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  siteTop: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.lg },
  siteTile: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: TileColors.teal.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  siteMain: { flex: 1 },
  siteName: { ...Typography.bodyStrong, fontSize: 16, lineHeight: 21, color: Colors.textPrimary },
  siteAddress: {
    ...Typography.caption,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  siteContact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.md,
    marginLeft: 46 + Spacing.lg, // aligned to the text column, not under the tile
  },
  siteContactText: { ...Typography.caption, fontSize: 12, color: Colors.textTertiary, flexShrink: 1 },
  siteSummary: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
  },

  // The search field owns the gap below the site card and the one above the
  // list, so the header can sit flush with the rows it labels.
  searchWrap: { marginTop: Spacing.xl, marginBottom: Spacing.lg },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.md,
  },
  noteText: {
    ...Typography.caption,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.textTertiary,
    flex: 1,
  },
});
