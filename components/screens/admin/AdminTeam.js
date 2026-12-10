import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../../constants/theme';
import { useData } from '../../../context/DataContext';
import SearchBar from '../../ui/SearchBar';
import FilterChips from '../../ui/FilterChips';
import Badge from '../../ui/Badge';
import Avatar from '../../ui/Avatar';
import EmptyState from '../../ui/EmptyState';
import Fab from '../../ui/Fab';
import Sheet from '../../ui/Sheet';
import ActionSheet from '../../ui/ActionSheet';
import ConfirmDialog from '../../ui/ConfirmDialog';
import { ListGroup, ListRow } from '../../ui/ListRow';
import TechnicianForm from '../../forms/TechnicianForm';
import { pluralize } from '../../../utils/format';
import { recordTime } from '../../../utils/report';

/**
 * Technician Accounts — the ADMIN people directory (full CRUD).
 *
 * WHY THIS STRUCTURE
 * A roster is reference data about PEOPLE, so it gets the pattern people
 * directories use everywhere (Slack admin, Google Workspace, Rippling):
 * search on top, status filters with live counts, then one grouped list of
 * rows — not a grid of cards. Cards would triple the vertical space per
 * technician and push most of the team below the fold.
 *
 *   • Status chips carry their own counts — All (4) · Active (3) · Inactive (1).
 *     Counts describe the roster, not the current view, so they hold still while
 *     you switch chips and only narrow with the search. This also replaces the
 *     old "4 TECHNICIANS" heading, which said the same thing twice.
 *   • Filtered to All, the roster splits into two groups: who is on the team and
 *     whose access is paused. Paused accounts stay listed (their service history
 *     still references them) but sit apart, so nobody assigns work to an account
 *     that cannot sign in. When one status is selected the group heading drops
 *     out, because it would only repeat the chip.
 *   • Groups do NOT collapse. Collapsing suits a long reference catalog; a roster
 *     you assign work from should be fully visible.
 *
 * THE ROW IS AN ACCOUNT ROW: IDENTITY, STATUS, ACTIONS
 * This screen manages ACCOUNTS — the administrator creates these people here,
 * and they sign in with them on the technician side. So the row carries exactly
 * what an account is: the person (circular avatar — Material reserves the circle
 * for a person), their name, their sign-in email, an inline badge when access is
 * paused, and the kebab with Edit / Pause / Delete.
 *
 * An earlier revision put a right-aligned workload column here — "8 records",
 * "Last today" — and it was the same category error the Catalog already
 * corrected: those numbers are produced by technicians doing field work, not by
 * the administrator managing accounts. Workload belongs where the work is: the
 * technician's own feed, the site summaries under History, and the reports still
 * to come. On an account screen it only invites the owner to judge people by a
 * column while they are trying to add, pause or delete a login.
 *
 * The one place a count still appears is where an irreversible action needs it:
 * the delete confirmation names the records that person logged and states that
 * they stay on file, because those records belong to the appliances, not to the
 * account.
 *
 * DATA INTEGRITY
 * Records logged and last active are COMPUTED from the service records in the
 * store, never read from a stored counter. The seeded technicians once claimed
 * 18/11/7/4 records between them while only four records existed in total, all
 * of them James Rivera's. A compliance app that invents workload numbers is
 * worse than one that shows none.
 *
 * Records identify their author by NAME, not by id, so the join is a trimmed
 * case-insensitive name match ("James rivera" and "James Rivera" are the same
 * person). When this moves to Firestore in Chunk 2, store technicianId on the
 * record and this becomes an exact key lookup.
 *
 * ACTIONS
 * One primary create action, so one extended FAB — labelled, because a bare "＋"
 * does not say what is being added. Row tap opens the same edit sheet as the
 * menu's Edit, matching the Catalog screen. Pausing access asks for confirmation
 * and names the person; restoring access does not ask, because undoing a pause
 * is never destructive. Deleting permanently asks, and states that the records
 * that person logged stay on file — those belong to the appliance, not the
 * account.
 */

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const nameKey = (name) => String(name || '').trim().toLowerCase();

export default function TeamScreen() {
  const {
    technicians,
    records,
    addTechnician,
    updateTechnician,
    setTechnicianStatus,
    deleteTechnician,
  } = useData();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [menuFor, setMenuFor] = useState(null);
  const [confirmFor, setConfirmFor] = useState(null); // { mode: 'pause' | 'delete', item }

  /** Workload per technician, derived live from the service records. */
  const activity = useMemo(() => {
    const map = new Map();
    records.forEach((record) => {
      const key = nameKey(record.technician);
      if (!key) return;
      const time = recordTime(record.date);
      const hit = map.get(key);
      if (!hit) {
        map.set(key, { count: 1, latest: time, latestDate: record.date });
      } else {
        hit.count += 1;
        if (time > hit.latest) {
          hit.latest = time;
          hit.latestDate = record.date;
        }
      }
    });
    return map;
  }, [records]);

  const q = nameKey(query);

  /** Trimmed, case-insensitive substring match over name, email, phone and id. */
  const matches = (tech) =>
    !q ||
    nameKey(tech.name).includes(q) ||
    nameKey(tech.email).includes(q) ||
    nameKey(tech.phone).includes(q) ||
    nameKey(tech.id).includes(q);

  const searched = technicians.filter(matches);

  // Counts describe the roster, not the view: they narrow with the search but
  // never change when a chip is tapped.
  const counts = {
    all: searched.length,
    active: searched.filter((t) => t.status !== 'inactive').length,
    inactive: searched.filter((t) => t.status === 'inactive').length,
  };

  const groups = [
    {
      key: 'active',
      label: 'On the team',
      data: status === 'inactive' ? [] : searched.filter((t) => t.status !== 'inactive'),
    },
    {
      key: 'inactive',
      label: 'Access paused',
      data: status === 'active' ? [] : searched.filter((t) => t.status === 'inactive'),
    },
  ].filter((group) => group.data.length > 0);

  const visibleCount = groups.reduce((total, group) => total + group.data.length, 0);
  const rosterEmpty = technicians.length === 0;
  const showGroupHeaders = status === 'all';

  // ---- Actions ----
  const openAdd = () => {
    setEditing(null);
    setFormVisible(true);
  };

  const openEdit = (tech) => {
    setMenuFor(null);
    setEditing(tech);
    setFormVisible(true);
  };

  const handleSubmit = (data) => {
    if (editing) updateTechnician(data);
    else addTechnician(data);
    setFormVisible(false);
    setEditing(null);
  };

  /**
   * Ask before anything blocking or irreversible. The row menu closes before the
   * dialog opens so two modals never stack on top of each other.
   */
  const askToConfirm = (mode, tech) => {
    setMenuFor(null);
    setConfirmFor({ mode, item: tech });
  };

  const runConfirm = () => {
    if (!confirmFor) return;
    const { mode, item } = confirmFor;
    if (mode === 'delete') deleteTechnician(item.id);
    else setTechnicianStatus(item.id, 'inactive');
    setConfirmFor(null);
  };

  const restoreAccess = (tech) => {
    setTechnicianStatus(tech.id, 'active');
    setMenuFor(null);
  };

  const clearFilters = () => {
    setQuery('');
    setStatus('all');
  };

  const menuActions = menuFor
    ? [
        {
          icon: 'create-outline',
          label: 'Edit details',
          onPress: () => openEdit(menuFor),
          testID: 'menu-edit',
        },
        menuFor.status === 'active'
          ? {
              icon: 'pause-circle-outline',
              label: 'Pause access',
              destructive: true,
              onPress: () => askToConfirm('pause', menuFor),
              testID: 'menu-deactivate',
            }
          : {
              icon: 'checkmark-circle-outline',
              label: 'Restore access',
              onPress: () => restoreAccess(menuFor),
              testID: 'menu-reactivate',
            },
        {
          icon: 'trash-outline',
          label: 'Delete permanently',
          destructive: true,
          onPress: () => askToConfirm('delete', menuFor),
          testID: 'menu-delete',
        },
      ]
    : [];

  // ---- Confirmation copy: plain, and specific about what survives ----
  const confirmIsDelete = confirmFor?.mode === 'delete';
  const confirmName = confirmFor?.item?.name || 'This technician';
  const confirmRecords = confirmFor
    ? activity.get(nameKey(confirmFor.item.name))?.count || 0
    : 0;

  const confirmMessage = !confirmFor
    ? ''
    : confirmIsDelete
      ? confirmRecords === 0
        ? `${confirmName} will be removed from your team for good. They have logged no records, so no history is affected.`
        : `${confirmName} will be removed from your team for good. The ${pluralize(
            confirmRecords,
            'record'
          )} they logged — service visits and the installations they commissioned — ${
            confirmRecords === 1 ? 'stays' : 'stay'
          } on file with their name attached, because those records belong to the appliances and not to the account.`
      : `${confirmName} will not be able to sign in. The records they already logged stay on file and keep their name.`;

  return (
    <View style={styles.flex} testID="team">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search technicians…"
          testID="team-search"
        />

        <FilterChips
          filters={STATUS_FILTERS}
          value={status}
          counts={counts}
          onChange={setStatus}
          testID="team-filter"
        />

        {groups.map((group) => (
          <View key={group.key} style={styles.section}>
            {showGroupHeaders ? (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>{group.label}</Text>
                <View style={styles.countPill}>
                  <Text style={styles.countText}>{group.data.length}</Text>
                </View>
              </View>
            ) : null}
            <ListGroup>
              {group.data.map((tech, index) => {
                const paused = tech.status === 'inactive';
                return (
                  <ListRow
                    key={tech.id}
                    first={index === 0}
                    dim={paused}
                    onPress={() => openEdit(tech)}
                    onMenu={() => setMenuFor(tech)}
                    testID={`tech-${tech.id}`}
                    menuTestID={`manage-${tech.id}`}
                    menuLabel={`Manage ${tech.name}`}
                    accessibilityLabel={`${tech.name}, ${tech.email}${
                      paused ? ', access paused' : ''
                    }`}
                    avatar={
                      <Avatar name={tech.name} size={40} variant={paused ? 'muted' : 'accent'} />
                    }
                    title={tech.name}
                    subtitle={tech.email}
                    badge={paused ? <Badge label="Inactive" tone="neutral" /> : null}
                  />
                );
              })}
            </ListGroup>
          </View>
        ))}

        {visibleCount === 0 ? (
          <EmptyState
            testID="team-empty"
            icon="people-outline"
            title={rosterEmpty ? 'No technicians yet' : 'No technicians match'}
            message={
              rosterEmpty
                ? 'Add your first technician so they can sign in and start logging service work.'
                : q
                  ? `Nothing on the roster matches “${query.trim()}”.`
                  : 'No accounts have this status right now.'
            }
            actionLabel={rosterEmpty ? 'Add technician' : 'Clear filters'}
            onAction={rosterEmpty ? openAdd : clearFilters}
          />
        ) : null}

        <View style={styles.bottomGap} />
      </ScrollView>

      <Fab icon="person-add" label="Add technician" onPress={openAdd} testID="fab-add-tech" />

      {/* Add / edit account */}
      <Sheet
        visible={formVisible}
        title={editing ? 'Edit technician' : 'Add technician'}
        onClose={() => setFormVisible(false)}
        testID="tech-form-sheet"
      >
        <TechnicianForm
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={() => setFormVisible(false)}
        />
      </Sheet>

      {/* Row actions */}
      <ActionSheet
        visible={!!menuFor}
        title={menuFor?.name}
        onClose={() => setMenuFor(null)}
        actions={menuActions}
      />

      {/* Pausing blocks sign-in and deleting is irreversible, so both ask first */}
      <ConfirmDialog
        visible={!!confirmFor}
        title={
          confirmIsDelete ? 'Delete this technician permanently?' : "Pause this technician's access?"
        }
        message={confirmMessage}
        confirmLabel={confirmIsDelete ? 'Delete permanently' : 'Pause access'}
        onConfirm={runConfirm}
        onCancel={() => setConfirmFor(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.sm },
  bottomGap: { height: 120 },

  section: { marginBottom: Spacing.xxl },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 32,
    marginBottom: Spacing.sm,
  },
  sectionLabel: {
    ...Typography.overline,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  countPill: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  countText: { ...Typography.captionStrong, color: Colors.textSecondary, fontSize: 11 },
});
