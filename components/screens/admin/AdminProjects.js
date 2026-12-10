import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Colors, Spacing } from '../../../constants/theme';
import { useData } from '../../../context/DataContext';
import AppHeader from '../../layout/AppHeader';
import SegmentedControl from '../../ui/SegmentedControl';
import SearchBar from '../../ui/SearchBar';
import FilterChips from '../../ui/FilterChips';
import Badge from '../../ui/Badge';
import EmptyState from '../../ui/EmptyState';
import Fab from '../../ui/Fab';
import Sheet from '../../ui/Sheet';
import ActionSheet from '../../ui/ActionSheet';
import ConfirmDialog from '../../ui/ConfirmDialog';
import DrillRow from '../../ui/DrillRow';
import ProjectForm from '../../forms/ProjectForm';
import ModelForm from '../../forms/ModelForm';
import { pluralize } from '../../../utils/format';
import { recordsForProject, unitsForProject } from '../../../utils/report';

/**
 * Catalog — the reference data the ADMINISTRATOR enters and maintains: commercial
 * projects (sites) and AC models (equipment specifications).
 *
 * ONE SCREEN, ONE COLLECTION VISIBLE AT A TIME
 * A segmented control at the top switches between Projects and AC Models. They
 * were stacked in one scroll for a revision and the second list fell below the
 * fold, so it might as well not have been there; they were two bottom tabs for a
 * revision before that, and a reference catalog does not deserve two of the bar's
 * four slots. A segmented control is the pattern Apple prescribes for closely
 * related but mutually exclusive sister views, and Material 3 ships the same
 * component — see ui/SegmentedControl for the full reasoning.
 *
 * Because only one collection is on screen at a time, there is exactly ONE
 * create action visible at any moment, so the screen gets a single FAB whose
 * label follows the segment. That is the condition under which a FAB is correct;
 * two section-header Add buttons were the workaround for showing both at once.
 *
 * ONLY WHAT THE ADMINISTRATOR ENTERED
 * Rows show the fields from the entry forms and nothing else:
 *   • Project — name, address, status. The site contact is NOT a third grey
 *     line on the row: it lives in the edit sheet and on the technician's site
 *     card, which is where someone actually needs it. A registry row carries
 *     the fewest facts that identify the entry.
 *   • AC model — manufacturer, model, equipment type, capacity, status
 *
 * THE ROW SHAPE: A KIND TILE, ONE LINE, A KEBAB
 * Registry lists in the apps this project models itself on — Shopify's product
 * list, Square's item library, Stripe's object lists, Material 3's own list
 * anatomy — all lead with a cue for the KIND of thing, carry one secondary
 * line, and end in a single trailing control. The earlier text-first rows put
 * three stacked grey lines and a status badge on every site, which is the wall
 * of type this app has been removing everywhere else; heights varied with the
 * badge and nothing on the row said what a tap or a kebab does. Now: a square
 * kind-tile (a building for a site, a cube for a specification — M3's avatar
 * guidance reserves circles for people and squares for things), the name, one
 * supporting line, an inline badge ONLY when an entry deviates from the default
 * (inactive), and the kebab as a sibling control for Edit / Deactivate /
 * Delete. Tapping the row itself is the primary management action: the edit
 * sheet. No chevron, because nothing here pushes a screen.
 *
 * Earlier revisions printed derived counts on every row ("2 units", "2 records",
 * "1 installed", "Last service …"). Those numbers are NOT the administrator's
 * data — they are produced by technicians registering units and logging visits.
 * Showing them here mixed two jobs on one screen and implied the administrator
 * manages installed units from the catalog, which is against the role boundary:
 * registration happens technician-side, and the admin only ever views units.
 *
 * The catalog's real purpose is to be the source list a technician picks from.
 * At first install the technician chooses an AC model from exactly what is
 * entered here, so this screen is data entry, not a dashboard.
 *
 * The counts did not disappear from the app — they moved to where the work is:
 * History reports units, records and last activity per site, and Technician
 * Accounts reports records per person. Both derive those numbers live from the
 * store.
 *
 * DATA INTEGRITY
 * The delete confirmation is the one place this screen still counts units and
 * records, because naming what survives is the only way an irreversible action
 * can be informed. Those figures are computed live from the store at the moment
 * the dialog opens — never read from a stored field.
 *
 * DELETING
 * Deactivate hides an entry from new work and keeps everything. Deleting removes
 * the catalog entry for good — but installed units carry their own copy of
 * projectId, projectName, manufacturer, model and equipmentType, and records hang
 * off the units, so the appliance register and the service log both survive and
 * stay readable and exportable under History.
 */

const SEGMENTS = [
  { value: 'projects', label: 'Projects' },
  { value: 'models', label: 'AC Models' },
];

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function AdminProjects() {
  const {
    projects,
    models,
    units,
    records,
    addProject,
    updateProject,
    setProjectStatus,
    deleteProject,
    addModel,
    updateModel,
    setModelStatus,
    deleteModel,
  } = useData();

  const [segment, setSegment] = useState('projects');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [formType, setFormType] = useState(null); // 'project' | 'model' | null
  const [editing, setEditing] = useState(null);
  const [menuFor, setMenuFor] = useState(null); // { kind, item }
  const [confirmFor, setConfirmFor] = useState(null); // { mode, kind, item }

  const inProjects = segment === 'projects';
  const q = query.trim().toLowerCase();

  /**
   * Dependents per site, computed live — used ONLY by the delete confirmation,
   * so an administrator is told what survives before anything irreversible
   * happens. Never rendered on a row: these are technician-produced numbers and
   * this screen is the administrator's data entry.
   */
  const dependents = useMemo(() => {
    const map = new Map();
    projects.forEach((p) => {
      const siteUnits = unitsForProject(units, p.id);
      map.set(p.id, {
        units: siteUnits.length,
        records: recordsForProject(records, siteUnits).length,
      });
    });
    return map;
  }, [projects, units, records]);

  /** Installs per model, computed live — also only for the delete warning. */
  const installs = useMemo(() => {
    const map = new Map();
    models.forEach((m) => map.set(m.id, units.filter((u) => u.modelId === m.id).length));
    return map;
  }, [models, units]);

  const matchesStatus = (item) =>
    status === 'all' ||
    (status === 'active' ? item.status === 'active' : item.status !== 'active');

  const projectMatches = (p) =>
    !q ||
    p.name.toLowerCase().includes(q) ||
    p.address.toLowerCase().includes(q) ||
    (p.contact || '').toLowerCase().includes(q);

  const modelMatches = (m) =>
    !q ||
    `${m.manufacturer} ${m.model}`.toLowerCase().includes(q) ||
    (m.equipmentType || '').toLowerCase().includes(q) ||
    (m.capacity || '').toLowerCase().includes(q);

  const searchedProjects = projects.filter(projectMatches);
  const searchedModels = models.filter(modelMatches);

  /** The one visible collection, after search and status. */
  const visible = (inProjects ? searchedProjects : searchedModels).filter(matchesStatus);

  // Counts describe the collection, not the view: they narrow with the search
  // but never change when a chip is tapped.
  const searched = inProjects ? searchedProjects : searchedModels;
  const counts = {
    all: searched.length,
    active: searched.filter((i) => i.status === 'active').length,
    inactive: searched.filter((i) => i.status !== 'active').length,
  };

  const filtering = Boolean(q) || status !== 'all';
  const collectionEmpty = inProjects ? projects.length === 0 : models.length === 0;

  /**
   * Switching collections is a fresh question, so the search and the status
   * chip reset. Carrying "carrier" from AC Models into Projects would show an
   * empty list that looks like the app lost the projects.
   */
  const switchSegment = (next) => {
    if (next === segment) return;
    setSegment(next);
    setQuery('');
    setStatus('all');
  };

  // ---- Actions ----
  const kind = inProjects ? 'project' : 'model';

  const openAdd = () => {
    setEditing(null);
    setFormType(kind);
  };

  const openEdit = (item) => {
    setMenuFor(null);
    setEditing(item);
    setFormType(kind);
  };

  const closeForm = () => {
    setFormType(null);
    setEditing(null);
  };

  const handleSubmit = (formData) => {
    if (formType === 'project') {
      if (editing) updateProject(formData);
      else addProject(formData);
    } else if (formType === 'model') {
      if (editing) updateModel(formData);
      else addModel(formData);
    }
    closeForm();
  };

  const askToConfirm = (mode, item) => {
    setMenuFor(null);
    setConfirmFor({ mode, kind, item });
  };

  const runConfirm = () => {
    if (!confirmFor) return;
    const { mode, kind: k, item } = confirmFor;
    if (mode === 'delete') {
      if (k === 'project') deleteProject(item.id);
      else deleteModel(item.id);
    } else if (k === 'project') {
      setProjectStatus(item.id, 'inactive');
    } else {
      setModelStatus(item.id, 'inactive');
    }
    setConfirmFor(null);
  };

  /** Restoring is never destructive, so it asks nothing and just happens. */
  const reactivate = (k, item) => {
    if (k === 'model') setModelStatus(item.id, 'active');
    else setProjectStatus(item.id, 'active');
    setMenuFor(null);
  };

  const clearFilters = () => {
    setQuery('');
    setStatus('all');
  };

  const itemLabel = (k, item) =>
    k === 'project' ? item.name : `${item.manufacturer} ${item.model}`;

  const menuActions = menuFor
    ? [
        {
          icon: 'create-outline',
          label: 'Edit details',
          onPress: () => openEdit(menuFor.item),
          testID: 'menu-edit',
        },
        menuFor.item.status === 'active'
          ? {
              icon: 'ban-outline',
              label: 'Deactivate',
              destructive: true,
              onPress: () => askToConfirm('deactivate', menuFor.item),
              testID: 'menu-deactivate',
            }
          : {
              icon: 'checkmark-circle-outline',
              label: 'Reactivate',
              onPress: () => reactivate(menuFor.kind, menuFor.item),
              testID: 'menu-reactivate',
            },
        {
          icon: 'trash-outline',
          label: 'Delete permanently',
          destructive: true,
          onPress: () => askToConfirm('delete', menuFor.item),
          testID: 'menu-delete',
        },
      ]
    : [];

  // ---- Confirmation copy: plain, and specific about what survives ----
  const confirmIsDelete = confirmFor?.mode === 'delete';
  const confirmIsProject = confirmFor?.kind === 'project';
  const confirmName = confirmFor ? itemLabel(confirmFor.kind, confirmFor.item) : '';

  const confirmMessage = (() => {
    if (!confirmFor) return '';
    if (!confirmIsDelete) {
      return confirmIsProject
        ? `${confirmName} will be hidden from new work. Installed units and their records stay on file.`
        : `${confirmName} will no longer be offered when a technician installs a unit. Appliances already installed from it are unaffected.`;
    }
    if (confirmIsProject) {
      const dep = dependents.get(confirmFor.item.id) || { units: 0, records: 0 };
      return dep.units === 0
        ? `${confirmName} will be removed from your projects for good. Nothing is registered at this site, so no history is affected.`
        : `${confirmName} will be removed from your projects for good. Its ${pluralize(
            dep.units,
            'unit'
          )} and ${pluralize(dep.records, 'record')} stay on file and remain readable under History — every log entry, including each appliance's installation. The site address and contact leave with it.`;
    }
    const installed = installs.get(confirmFor.item.id) || 0;
    return installed === 0
      ? `${confirmName} will be removed from your equipment catalog for good. Nothing has been installed from it, so no history is affected.`
      : `${confirmName} will be removed from your equipment catalog for good. ${
          installed === 1
            ? 'The unit already installed from it keeps its own details and full service history'
            : `${installed} units are already installed from it. Those units keep their own details and full service history`
        } — technicians simply cannot pick this model for a new install.`;
  })();

  return (
    <View style={styles.flex} testID="catalog">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AppHeader
          greeting="Catalog"
          name={inProjects ? 'Projects' : 'AC Models'}
          subtitle={`${projects.length} sites · ${models.length} models`}
        />

        <SegmentedControl
          segments={SEGMENTS}
          value={segment}
          onChange={switchSegment}
          testID="catalog-segment"
        />

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={inProjects ? 'Search sites and addresses…' : 'Search manufacturer, model…'}
          testID="catalog-search"
        />

        <FilterChips
          filters={STATUS_FILTERS}
          value={status}
          counts={counts}
          onChange={setStatus}
          testID="catalog-filter"
        />

        {visible.length === 0 ? (
          <EmptyState
            testID="catalog-empty"
            icon={inProjects ? 'business-outline' : 'snow-outline'}
            title={
              collectionEmpty
                ? inProjects
                  ? 'No projects yet'
                  : 'No AC models yet'
                : 'Nothing matches'
            }
            message={
              collectionEmpty
                ? inProjects
                  ? 'Add the commercial sites your technicians service.'
                  : 'Add the equipment your technicians pick from when they install a unit.'
                : filtering
                  ? `No ${inProjects ? 'project' : 'model'} matches${
                      q ? ` “${query.trim()}”` : ' this filter'
                    }.`
                  : 'Nothing here right now.'
            }
            actionLabel={collectionEmpty ? (inProjects ? 'Add project' : 'Add model') : 'Clear filters'}
            onAction={collectionEmpty ? openAdd : clearFilters}
          />
        ) : (
          <View testID={inProjects ? 'projects-group' : 'models-group'}>
            {inProjects
              ? visible.map((item, index) => {
                  const inactive = item.status !== 'active';
                  return (
                    <DrillRow
                      key={item.id}
                      first={index === 0}
                      icon="business"
                      tone="navy"
                      onPress={() => openEdit(item)}
                      menu={{
                        onPress: () => setMenuFor({ kind, item }),
                        label: `Manage ${item.name}`,
                        testID: `manage-${item.id}`,
                      }}
                      testID={`project-${item.id}`}
                      accessibilityLabel={`${item.name}, ${item.address}${
                        inactive ? ', inactive' : ''
                      }`}
                      title={item.name}
                      subtitle={item.address}
                      badge={inactive ? <Badge label="Inactive" tone="neutral" /> : null}
                    />
                  );
                })
              : visible.map((item, index) => {
                  const inactive = item.status !== 'active';
                  const spec = [item.equipmentType, item.capacity].filter(Boolean).join(' · ');
                  return (
                    <DrillRow
                      key={item.id}
                      first={index === 0}
                      icon="cube-outline"
                      tone="navy"
                      onPress={() => openEdit(item)}
                      menu={{
                        onPress: () => setMenuFor({ kind, item }),
                        label: `Manage ${item.manufacturer} ${item.model}`,
                        testID: `manage-${item.id}`,
                      }}
                      testID={`model-${item.id}`}
                      accessibilityLabel={`${item.manufacturer} ${item.model}, ${spec}${
                        inactive ? ', inactive' : ''
                      }`}
                      title={`${item.manufacturer} ${item.model}`}
                      subtitle={spec || 'Equipment type not set'}
                      badge={inactive ? <Badge label="Inactive" tone="neutral" /> : null}
                    />
                  );
                })}
          </View>
        )}

        <View style={styles.bottomGap} />
      </ScrollView>

      {/* ONE create action, because only one collection is on screen at a time */}
      <Fab
        label={inProjects ? 'Add project' : 'Add model'}
        onPress={openAdd}
        testID="fab-add"
      />

      {/* Create / edit form — one sheet, two forms */}
      <Sheet
        visible={Boolean(formType)}
        title={
          editing
            ? formType === 'project'
              ? 'Edit project'
              : 'Edit AC model'
            : formType === 'project'
              ? 'New project'
              : 'New AC model'
        }
        onClose={closeForm}
        testID="catalog-form-sheet"
      >
        {formType === 'project' ? (
          <ProjectForm initial={editing} onSubmit={handleSubmit} onCancel={closeForm} />
        ) : formType === 'model' ? (
          <ModelForm initial={editing} onSubmit={handleSubmit} onCancel={closeForm} />
        ) : null}
      </Sheet>

      <ActionSheet
        visible={Boolean(menuFor)}
        title={menuFor ? itemLabel(menuFor.kind, menuFor.item) : ''}
        onClose={() => setMenuFor(null)}
        actions={menuActions}
      />

      <ConfirmDialog
        visible={Boolean(confirmFor)}
        title={
          confirmIsDelete
            ? confirmIsProject
              ? 'Delete this project permanently?'
              : 'Delete this AC model permanently?'
            : confirmIsProject
              ? 'Deactivate project?'
              : 'Deactivate AC model?'
        }
        message={confirmMessage}
        confirmLabel={confirmIsDelete ? 'Delete permanently' : 'Deactivate'}
        onConfirm={runConfirm}
        onCancel={() => setConfirmFor(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.sm },
  // Clears the FAB so the last row is never covered by it
  bottomGap: { height: 112 },
});
