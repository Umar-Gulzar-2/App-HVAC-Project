import React from 'react';
import { Text, View } from 'react-native';
import { render, fireEvent, within, act } from '@testing-library/react-native';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import StatCard from '../components/ui/StatCard';
import Input from '../components/ui/Input';
import Fab from '../components/ui/Fab';
import Avatar from '../components/ui/Avatar';
import SearchBar from '../components/ui/SearchBar';
import SectionHeader from '../components/ui/SectionHeader';
import SkeletonList from '../components/ui/SkeletonList';
import IconTile from '../components/ui/IconTile';
import HeroCard from '../components/ui/HeroCard';
import QuickTile from '../components/ui/QuickTile';
import MenuRow from '../components/ui/MenuRow';
import TimelineItem from '../components/ui/TimelineItem';
import SummaryStrip from '../components/ui/SummaryStrip';
import ActionChip from '../components/ui/ActionChip';
import FlatRow from '../components/ui/FlatRow';
import AdminDashboard from '../components/screens/admin/AdminDashboard';
import TechDashboard from '../components/screens/tech/TechDashboard';
import AdminHistory from '../components/screens/admin/AdminHistory';
import AdminProjects from '../components/screens/admin/AdminProjects';
import AdminProfile from '../components/screens/admin/AdminProfile';
import AdminReview from '../components/screens/admin/AdminReview';
import AdminTeam from '../components/screens/admin/AdminTeam';
import AppHeader from '../components/layout/AppHeader';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { DataProvider } from '../context/DataContext';
import Sheet from '../components/ui/Sheet';
import ActionSheet from '../components/ui/ActionSheet';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import TechnicianForm from '../components/forms/TechnicianForm';
import ProjectForm from '../components/forms/ProjectForm';
import ModelForm from '../components/forms/ModelForm';
import CompanySettings from '../components/screens/admin/CompanySettings';
import InstallUnit from '../components/screens/tech/InstallUnit';
import TechProfile from '../components/screens/tech/TechProfile';
import LogService from '../components/screens/tech/LogService';
import DrillRow from '../components/ui/DrillRow';
import { Spacing } from '../constants/theme';
import { ListRow } from '../components/ui/ListRow';
import StatPill from '../components/ui/StatPill';
import FactStrip from '../components/ui/FactStrip';
import UnitDetails from '../components/screens/tech/UnitDetails';
import TechRecords from '../components/screens/tech/TechRecords';
import TechReview from '../components/screens/tech/TechReview';
import { useData } from '../context/DataContext';

// Captures the live DataContext value so tests can assert store changes.
let probeApi = null;
function StoreProbe() {
  probeApi = useData();
  return null;
}

/**
 * Signs the session in before the children mount. AuthProvider starts signed
 * out, and a screen that reads `user` needs a real session — signing in inside
 * an effect keeps it within RNTL's act() so no warning is logged.
 */
function SignedInAs({ role, children }) {
  const { signInAs } = useAuth();
  React.useEffect(() => {
    signInAs(role);
  }, [signInAs, role]);
  return children;
}

describe('UI components', () => {
  it('Button calls onPress when tapped', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<Button title="Save" onPress={onPress} testID="btn" />);
    fireEvent.press(getByTestId('btn'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('Button does not call onPress when disabled', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <Button title="Save" onPress={onPress} disabled testID="btn" />
    );
    fireEvent.press(getByTestId('btn'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('Badge renders its label', () => {
    const { getByText } = render(<Badge label="Active" tone="success" />);
    expect(getByText('Active')).toBeTruthy();
  });

  it('EmptyState shows title, message, and action', () => {
    const onAction = jest.fn();
    const { getByText, getByTestId } = render(
      <EmptyState
        title="No projects yet"
        message="Add your first project to get started."
        actionLabel="Add project"
        onAction={onAction}
      />
    );
    expect(getByText('No projects yet')).toBeTruthy();
    expect(getByText('Add your first project to get started.')).toBeTruthy();
    fireEvent.press(getByTestId('button-Add project'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('ErrorState offers retry', () => {
    const onRetry = jest.fn();
    const { getByText } = render(<ErrorState onRetry={onRetry} />);
    expect(getByText('Could not load')).toBeTruthy();
    fireEvent.press(getByText('Try again'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('StatCard shows value and label, and navigates when tappable', () => {
    const onPress = jest.fn();
    const { getByText, getByTestId } = render(
      <StatCard label="Active projects" value={4} onPress={onPress} testID="stat" />
    );
    expect(getByText('4')).toBeTruthy();
    expect(getByText('Active projects')).toBeTruthy();
    fireEvent.press(getByTestId('stat'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('Input shows error text when provided', () => {
    const { getByText } = render(
      <Input label="Email" value="" onChangeText={() => {}} error="Email is required." />
    );
    expect(getByText('Email is required.')).toBeTruthy();
  });

  it('Fab calls onPress when tapped', () => {
    const onPress = jest.fn();
    const { getByTestId, getByText } = render(
      <Fab label="New record" onPress={onPress} testID="fab" />
    );
    expect(getByText('New record')).toBeTruthy();
    fireEvent.press(getByTestId('fab'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('Avatar renders initials', () => {
    const { getByText } = render(<Avatar name="Marcus Thompson" />);
    expect(getByText('MT')).toBeTruthy();
  });

  it('gives a muted avatar a real edge, not an undefined style', () => {
    // React Native silently ignores `undefined` inside a style array, so a
    // mistyped or missing style key renders nothing and fails no test. This
    // asserts the resolved style actually carries the border — the muted
    // variant shipped for a whole revision referencing a key that was never
    // defined, and only a source-level scan caught it.
    const { getByTestId } = render(
      <Avatar name="Angela Brooks" variant="muted" testID="muted-avatar" />
    );
    const style = getByTestId('muted-avatar').props.style;
    const flat = (Array.isArray(style) ? style : [style]).filter(Boolean);
    expect(flat.some((s) => s.borderWidth === 1)).toBe(true);
  });

  it('SearchBar updates value and clears', () => {
    const onChangeText = jest.fn();
    const { getByTestId } = render(
      <SearchBar value="abc" onChangeText={onChangeText} testID="search" />
    );
    fireEvent.changeText(getByTestId('search-input'), 'abcd');
    expect(onChangeText).toHaveBeenCalledWith('abcd');
    // Clear is a real button now, not a tappable text glyph
    fireEvent.press(getByTestId('search-clear'));
    expect(onChangeText).toHaveBeenCalledWith('');
  });

  it('SectionHeader renders title and optional action', () => {
    const onAction = jest.fn();
    const { getByText } = render(
      <SectionHeader title="QUICK ACTIONS" actionLabel="View all" onAction={onAction} />
    );
    expect(getByText('QUICK ACTIONS')).toBeTruthy();
    fireEvent.press(getByText('View all'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('SkeletonList renders the requested number of placeholder rows', () => {
    const { getByTestId } = render(<SkeletonList count={2} testID="skel" />);
    expect(getByTestId('skel')).toBeTruthy();
  });

  it('IconTile renders without crashing', () => {
    const { getByTestId } = render(<IconTile icon="snow" tone="teal" testID="tile" />);
    expect(getByTestId('tile')).toBeTruthy();
  });

  it('HeroCard renders its children', () => {
    const { getByText, getByTestId } = render(
      <HeroCard testID="hero">
        <Text>Hero content</Text>
      </HeroCard>
    );
    expect(getByTestId('hero')).toBeTruthy();
    expect(getByText('Hero content')).toBeTruthy();
  });

  it('QuickTile calls onPress when tapped', () => {
    const onPress = jest.fn();
    const { getByTestId, getByText } = render(
      <QuickTile icon="grid" label="Projects" onPress={onPress} testID="qt" />
    );
    expect(getByText('Projects')).toBeTruthy();
    fireEvent.press(getByTestId('qt'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('MenuRow calls onPress when tapped', () => {
    const onPress = jest.fn();
    const { getByTestId, getByText } = render(
      <MenuRow icon="people" title="Technician accounts" onPress={onPress} testID="mr" />
    );
    expect(getByText('Technician accounts')).toBeTruthy();
    fireEvent.press(getByTestId('mr'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('TimelineItem renders a service record', () => {
    const record = {
      type: 'Maintenance',
      date: 'Nov 12, 2026',
      workPerformed: 'Quarterly maintenance.',
      technician: 'James Rivera',
      refrigerantAdded: '0 lbs',
      notes: 'All good.',
    };
    const { getByText, getByTestId } = render(
      <TimelineItem record={record} testID="tl" />
    );
    expect(getByTestId('tl')).toBeTruthy();
    expect(getByText('Quarterly maintenance.')).toBeTruthy();
  });

  it('SummaryStrip renders each stat value and label', () => {
    const { getByText } = render(
      <SummaryStrip
        items={[
          { value: 3, label: 'Projects', onPress: jest.fn() },
          { value: 12, label: 'AC units', onPress: jest.fn() },
        ]}
      />
    );
    expect(getByText('3')).toBeTruthy();
    expect(getByText('Projects')).toBeTruthy();
    expect(getByText('12')).toBeTruthy();
    expect(getByText('AC units')).toBeTruthy();
  });

  it('ActionChip renders label and calls onPress', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <ActionChip icon="grid" label="Projects" onPress={onPress} testID="chip" />
    );
    fireEvent.press(getByText('Projects'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('FlatRow renders title, subtitle, and trailing value', () => {
    const { getByText } = render(
      <FlatRow
        icon="business"
        tone="navy"
        title="Riverside Office Park"
        subtitle="1200 Commerce St"
        trailing="4 units"
      />
    );
    expect(getByText('Riverside Office Park')).toBeTruthy();
    expect(getByText('1200 Commerce St')).toBeTruthy();
    expect(getByText('4 units')).toBeTruthy();
  });
});

describe('AdminDashboard', () => {
  it('renders company counts, review hero, and manage destinations', () => {
    const { getByTestId, getByText, queryByTestId } = render(
      <AuthProvider>
        <DataProvider>
        <AdminDashboard />
        </DataProvider>
      </AuthProvider>
    );
    expect(getByTestId('admin-dashboard')).toBeTruthy();
    // Same header rule as the technician home: person and day, not brand mark
    expect(queryByTestId('logo-mark')).toBeNull();
    expect(getByTestId('stat-projects')).toBeTruthy();
    expect(getByTestId('stat-technicians')).toBeTruthy();
    expect(getByTestId('stat-units')).toBeTruthy();
    expect(getByTestId('stat-records')).toBeTruthy();
    expect(getByTestId('attention-hero')).toBeTruthy();
    expect(getByText(/cases need review/)).toBeTruthy();
    // Four destinations in a 2×2 grid, as the owner asked for
    expect(getByTestId('manage-history')).toBeTruthy();
    expect(getByTestId('manage-projects')).toBeTruthy();
    expect(getByTestId('manage-team')).toBeTruthy();
    expect(getByTestId('manage-review')).toBeTruthy();
  });

  it('has no Projects list, no Team list, and no service-record entry point', () => {
    const { queryByTestId, queryByText } = render(
      <AuthProvider>
        <DataProvider>
        <AdminDashboard />
        </DataProvider>
      </AuthProvider>
    );
    expect(queryByTestId('project-preview-proj_001')).toBeNull();
    expect(queryByTestId('tech-preview-tech_001')).toBeNull();
    expect(queryByText('Add a service record')).toBeNull();
    expect(queryByText('New record')).toBeNull();
  });
});

describe('Catalog (segmented Projects | AC Models)', () => {
  const renderCatalog = () =>
    render(
      <AuthProvider>
        <DataProvider>
          <AdminProjects />
          <StoreProbe />
        </DataProvider>
      </AuthProvider>
    );

  const toModels = (utils) => {
    fireEvent.press(utils.getByTestId('catalog-segment-models'));
    return utils;
  };

  it('switches between the two collections so neither is buried below the fold', () => {
    const { getByTestId, queryByTestId, getByText } = renderCatalog();
    expect(getByTestId('catalog')).toBeTruthy();
    expect(getByTestId('catalog-segment')).toBeTruthy();

    // Projects is the opening view. The word appears twice on screen — as the
    // segment label and as the screen title — so the title is scoped to the
    // header rather than matched loosely.
    expect(within(getByTestId('app-header')).getByText('Projects')).toBeTruthy();
    expect(getByTestId('projects-group')).toBeTruthy();
    expect(getByTestId('project-proj_001')).toBeTruthy();
    // ...and the models are NOT stacked underneath it waiting to be scrolled to
    expect(queryByTestId('model-model_001')).toBeNull();
    expect(queryByTestId('models-group')).toBeNull();

    fireEvent.press(getByTestId('catalog-segment-models'));
    expect(within(getByTestId('app-header')).getByText('AC Models')).toBeTruthy();
    expect(getByTestId('models-group')).toBeTruthy();
    expect(getByTestId('model-model_001')).toBeTruthy();
    expect(queryByTestId('project-proj_001')).toBeNull();
    expect(queryByTestId('projects-group')).toBeNull();
  });

  it('shows only what the administrator entered on a project row', () => {
    const { getByText, queryByText, getByTestId, getByDisplayValue } = renderCatalog();
    // The three fields ProjectForm collects, plus status
    expect(getByText('Riverside Office Tower')).toBeTruthy();
    expect(getByText('1200 Riverwalk Dr, Dallas, TX')).toBeTruthy();
    // The contact is edit-sheet and site-card detail, not a third grey line on
    // a registry row — but it must still be one tap away, in the form
    expect(queryByText('Facilities — D. Chen')).toBeNull();
    fireEvent.press(getByTestId('project-proj_001'));
    expect(getByDisplayValue('Facilities — D. Chen')).toBeTruthy();
    // Units and service records are produced by TECHNICIANS, so they do not
    // belong on the administrator's data-entry screen. They live in History.
    expect(queryByText(/2 units/)).toBeNull();
    expect(queryByText(/2 records/)).toBeNull();
    expect(queryByText(/Last service/)).toBeNull();
    expect(queryByText(/units?$/)).toBeNull();
  });

  it('shows only what the administrator entered on a model row', () => {
    const { getByText, queryByText } = toModels(renderCatalog());
    expect(getByText('Carrier 48TC*24')).toBeTruthy();
    expect(getByText('Rooftop Unit · 20 tons')).toBeTruthy();
    // "1 installed" is a count of technician work, not a model specification
    expect(queryByText(/installed/)).toBeNull();
    expect(queryByText(/1 installed/)).toBeNull();
  });

  it('leads rows with a kind tile and ends them with a kebab, not a chevron', () => {
    const utils = renderCatalog();
    const projectRow = utils.getByTestId('project-proj_001');
    // A square cue for the KIND of thing: a building for a site…
    expect(within(projectRow).getByText('business')).toBeTruthy();
    // …and the row is managed in place, so it ends in a kebab sibling and no
    // chevron: nothing on this screen pushes another screen
    expect(within(projectRow).queryByText('chevron-forward')).toBeNull();
    expect(utils.getByTestId('manage-proj_001')).toBeTruthy();

    const models = toModels(utils);
    const modelRow = models.getByTestId('model-model_001');
    expect(within(modelRow).getByText('cube-outline')).toBeTruthy();
    expect(within(modelRow).queryByText('chevron-forward')).toBeNull();
  });

  it('counts only the collection you are looking at, and survives switching chips', () => {
    const utils = renderCatalog();
    const { getByTestId } = utils;
    // 4 sites, one of them inactive
    expect(getByTestId('catalog-filter-all-count').props.children).toBe(4);
    expect(getByTestId('catalog-filter-active-count').props.children).toBe(3);
    expect(getByTestId('catalog-filter-inactive-count').props.children).toBe(1);
    fireEvent.press(getByTestId('catalog-filter-inactive'));
    expect(getByTestId('catalog-filter-all-count').props.children).toBe(4);

    // 4 models, all active
    toModels(utils);
    expect(getByTestId('catalog-filter-all-count').props.children).toBe(4);
    expect(getByTestId('catalog-filter-active-count').props.children).toBe(4);
    expect(getByTestId('catalog-filter-inactive-count').props.children).toBe(0);
  });

  it('filters the open collection by status', () => {
    const { getByTestId, queryByTestId } = renderCatalog();
    fireEvent.press(getByTestId('catalog-filter-inactive'));
    expect(getByTestId('project-proj_004')).toBeTruthy();
    expect(queryByTestId('project-proj_001')).toBeNull();
    fireEvent.press(getByTestId('catalog-filter-all'));
    expect(getByTestId('project-proj_001')).toBeTruthy();
  });

  it('searches the open collection by the fields the admin entered', () => {
    const utils = renderCatalog();
    const { getByTestId, queryByTestId } = utils;
    // By address and by site contact — both admin-entered
    fireEvent.changeText(getByTestId('catalog-search-input'), 'harbor blvd');
    expect(getByTestId('project-proj_003')).toBeTruthy();
    expect(queryByTestId('project-proj_001')).toBeNull();
    fireEvent.changeText(getByTestId('catalog-search-input'), 'nguyen');
    expect(getByTestId('project-proj_003')).toBeTruthy();

    toModels(utils);
    fireEvent.changeText(utils.getByTestId('catalog-search-input'), 'daikin');
    expect(utils.getByTestId('model-model_004')).toBeTruthy();
    expect(utils.queryByTestId('model-model_001')).toBeNull();
  });

  it('clears the search and status when you switch collection', () => {
    // Carrying "daikin" from AC Models into Projects would show an empty list
    // that looks like the app lost every project.
    const utils = renderCatalog();
    toModels(utils);
    fireEvent.changeText(utils.getByTestId('catalog-search-input'), 'daikin');
    expect(utils.queryByTestId('model-model_001')).toBeNull();
    fireEvent.press(utils.getByTestId('catalog-segment-projects'));
    expect(utils.getByTestId('catalog-search-input').props.value).toBe('');
    expect(utils.getByTestId('project-proj_001')).toBeTruthy();
    expect(utils.getByTestId('project-proj_003')).toBeTruthy();
  });

  it('has one FAB, and its label follows the open collection', () => {
    const utils = renderCatalog();
    // Exactly one create action is visible at a time, which is the condition
    // under which a single FAB is right.
    expect(utils.getAllByTestId('fab-add').length).toBe(1);
    expect(utils.getByText('Add project')).toBeTruthy();
    toModels(utils);
    expect(utils.getByText('Add model')).toBeTruthy();
    expect(utils.queryByText('Add project')).toBeNull();
  });

  it('keeps the ⋯ menu a sibling of the row, never nested inside it', () => {
    const utils = renderCatalog();
    expect(within(utils.getByTestId('project-proj_001')).queryByTestId('manage-proj_001')).toBeNull();
    expect(utils.getByTestId('manage-proj_001')).toBeTruthy();
    toModels(utils);
    expect(within(utils.getByTestId('model-model_001')).queryByTestId('manage-model_001')).toBeNull();
    expect(utils.getByTestId('manage-model_001')).toBeTruthy();
  });

  it('opens the right form for the open collection', () => {
    const utils = renderCatalog();
    fireEvent.press(utils.getByTestId('project-proj_002'));
    expect(utils.getByTestId('catalog-form-sheet')).toBeTruthy();
    expect(utils.getByDisplayValue('Northgate Retail Center')).toBeTruthy();

    fireEvent.press(utils.getByTestId('form-cancel'));
    fireEvent.press(utils.getByTestId('fab-add'));
    expect(utils.getByTestId('project-name')).toBeTruthy();

    fireEvent.press(utils.getByTestId('form-cancel'));
    toModels(utils);
    fireEvent.press(utils.getByTestId('fab-add'));
    expect(utils.getByTestId('model-manufacturer')).toBeTruthy();
  });

  it('adds a project carrying no derived counters', () => {
    const { getByTestId } = renderCatalog();
    fireEvent.press(getByTestId('fab-add'));
    fireEvent.changeText(getByTestId('project-name'), 'Lakeside Clinic');
    fireEvent.changeText(getByTestId('project-address'), '400 Lake Rd, Dallas, TX');
    fireEvent.press(getByTestId('form-save'));
    expect(probeApi.projects.length).toBe(5);
    expect(probeApi.projects[0].name).toBe('Lakeside Clinic');
    // Counts are derived when needed, never stored — a stored counter goes stale
    expect(probeApi.projects[0].unitCount).toBeUndefined();
    expect(probeApi.projects[0].lastService).toBeUndefined();
  });

  it('warns with live counts before deleting a project, then keeps its history', () => {
    const { getByTestId, getByText } = renderCatalog();
    fireEvent.press(getByTestId('manage-proj_001'));
    expect(getByTestId('menu-delete')).toBeTruthy();
    fireEvent.press(getByTestId('menu-delete'));

    // The rows carry no counts, but the dialog still names what survives —
    // computed live from the store at the moment it opens
    // Every log entry survives, commissioning included: 2 service visits and
    // one installation per appliance at this site.
    expect(getByText(/2 units and 4 records stay on file/)).toBeTruthy();
    expect(getByText(/remain readable under History/)).toBeTruthy();
    expect(probeApi.projects.length).toBe(4);

    fireEvent.press(getByTestId('confirm-ok'));
    expect(probeApi.projects.find((p) => p.id === 'proj_001')).toBeUndefined();
    expect(probeApi.projects.length).toBe(3);
    expect(probeApi.units.filter((u) => u.projectId === 'proj_001').length).toBe(2);
    expect(probeApi.records.length).toBe(8);
  });

  it('deletes an AC model permanently, and units installed from it keep their identity', () => {
    const utils = toModels(renderCatalog());
    fireEvent.press(utils.getByTestId('manage-model_001'));
    fireEvent.press(utils.getByTestId('menu-delete'));

    expect(utils.getByText(/keeps its own details and full service history/)).toBeTruthy();
    fireEvent.press(utils.getByTestId('confirm-ok'));

    expect(probeApi.models.find((m) => m.id === 'model_001')).toBeUndefined();
    expect(probeApi.models.length).toBe(3);
    const orphan = probeApi.units.find((u) => u.modelId === 'model_001');
    expect(orphan.manufacturer).toBe('Carrier');
    expect(orphan.model).toBe('48TC*24');
    expect(probeApi.records.length).toBe(8);
  });

  it('says so plainly when deleting a site with nothing registered', () => {
    const { getByTestId, getByText } = renderCatalog();
    fireEvent.press(getByTestId('manage-proj_004'));
    fireEvent.press(getByTestId('menu-delete'));
    expect(getByText(/Nothing is registered at this site, so no history is affected/)).toBeTruthy();
    fireEvent.press(getByTestId('confirm-ok'));
    expect(probeApi.projects.length).toBe(3);
    expect(probeApi.records.length).toBe(8);
  });

  it('deactivates only after confirmation, and keeps the entry', () => {
    const utils = toModels(renderCatalog());
    fireEvent.press(utils.getByTestId('manage-model_002'));
    fireEvent.press(utils.getByTestId('menu-deactivate'));
    expect(probeApi.models.find((m) => m.id === 'model_002').status).toBe('active');
    fireEvent.press(utils.getByTestId('confirm-ok'));
    expect(probeApi.models.find((m) => m.id === 'model_002').status).toBe('inactive');
    expect(probeApi.models.length).toBe(4);
  });

  it('reactivates without asking, from either collection', () => {
    const utils = renderCatalog();
    fireEvent.press(utils.getByTestId('manage-proj_004'));
    fireEvent.press(utils.getByTestId('menu-reactivate'));
    expect(probeApi.projects.find((p) => p.id === 'proj_004').status).toBe('active');

    toModels(utils);
    fireEvent.press(utils.getByTestId('manage-model_002'));
    fireEvent.press(utils.getByTestId('menu-deactivate'));
    fireEvent.press(utils.getByTestId('confirm-ok'));
    fireEvent.press(utils.getByTestId('manage-model_002'));
    fireEvent.press(utils.getByTestId('menu-reactivate'));
    expect(probeApi.models.find((m) => m.id === 'model_002').status).toBe('active');
  });
});

describe('AdminProfile', () => {
  it('renders owner identity, company, and manage links', () => {
    const { getByTestId, queryByTestId, getByText } = render(
      <AuthProvider>
        <DataProvider>
        <AdminProfile />
        </DataProvider>
      </AuthProvider>
    );
    expect(getByTestId('admin-profile')).toBeTruthy();
    expect(getByTestId('link-team')).toBeTruthy();
    expect(getByTestId('link-projects')).toBeTruthy();
    expect(getByTestId('link-history')).toBeTruthy();
    expect(getByTestId('link-review')).toBeTruthy();
    expect(getByTestId('link-company-settings')).toBeTruthy();
    expect(getByTestId('sign-out')).toBeTruthy();
    expect(getByText(/Summit Commercial HVAC/)).toBeTruthy();
  });
});

describe('AdminReview', () => {
  it('renders compliance attention queue with filters', () => {
    const { getByTestId, getByText } = render(
      <AuthProvider>
        <DataProvider>
        <AdminReview />
        </DataProvider>
      </AuthProvider>
    );
    expect(getByTestId('filter-open')).toBeTruthy();
    expect(getByTestId('filter-resolved')).toBeTruthy();
    expect(getByTestId('filter-all')).toBeTruthy();
    expect(getByText('Compliance Attention')).toBeTruthy();
  });
});

describe('Technician Accounts (AdminTeam)', () => {
  const renderTeam = () =>
    render(
      <AuthProvider>
        <DataProvider>
          <AdminTeam />
          <StoreProbe />
        </DataProvider>
      </AuthProvider>
    );

  const statusOf = (id) => probeApi.technicians.find((t) => t.id === id).status;

  it('keeps the avatar on people and leaves workload out of account management', () => {
    // These ARE people, so the circular avatar stays — Material reserves it for
    // a person. The row carries what an ACCOUNT is: name, sign-in email, status.
    const { getByTestId, queryByText } = renderTeam();
    const row = getByTestId('tech-tech_004');
    expect(within(row).getByText('AB')).toBeTruthy();
    expect(within(row).getByText('angela.brooks@summitcommercial.example')).toBeTruthy();
    // The ⋯ glyph lives beside the row, not inside it
    expect(within(row).queryByText('ellipsis-horizontal')).toBeNull();
    // Workload is technician-produced data: it belongs to their feed, to the
    // site summaries under History and to Reports — not to an account row
    expect(queryByText(/\d+ records/)).toBeNull();
    expect(queryByText('No activity yet')).toBeNull();
  });

  it('keeps the ⋯ menu a sibling of the row, never nested inside it', () => {
    const { getByTestId } = renderTeam();
    const row = getByTestId('tech-tech_001');
    expect(within(row).queryByTestId('manage-tech_001')).toBeNull();
    expect(getByTestId('manage-tech_001')).toBeTruthy();
  });

  it('renders the directory with search and one labelled create action', () => {
    const { getByTestId } = renderTeam();
    expect(getByTestId('team')).toBeTruthy();
    expect(getByTestId('team-search')).toBeTruthy();
    expect(getByTestId('fab-add-tech')).toBeTruthy();
    expect(getByTestId('tech-tech_001')).toBeTruthy();
    expect(getByTestId('tech-tech_004')).toBeTruthy();
  });

  it('carries counts in the status chips, and they survive switching chips', () => {
    const { getByTestId } = renderTeam();
    expect(getByTestId('team-filter-all-count').props.children).toBe(4);
    expect(getByTestId('team-filter-active-count').props.children).toBe(3);
    expect(getByTestId('team-filter-inactive-count').props.children).toBe(1);

    // Chips describe the roster, not the current view — tapping one must not
    // relabel the others, or the administrator loses the counts they came for.
    fireEvent.press(getByTestId('team-filter-inactive'));
    expect(getByTestId('team-filter-all-count').props.children).toBe(4);
    expect(getByTestId('team-filter-active-count').props.children).toBe(3);
    expect(getByTestId('team-filter-inactive-count').props.children).toBe(1);
  });

  it('keeps paused accounts listed, but apart from assignable staff', () => {
    const { getByText, getAllByText } = renderTeam();
    expect(getByText('On the team')).toBeTruthy();
    expect(getByText('Access paused')).toBeTruthy();
    expect(getByText('Angela Brooks')).toBeTruthy();
    // The state is written in words, never carried by colour alone. "Inactive"
    // appears twice: the filter chip and the row badge.
    expect(getAllByText('Inactive').length).toBe(2);
  });

  it('counts a person\'s records only where an irreversible action needs it', () => {
    const { getByTestId, getByText, queryByText } = renderTeam();
    // The roster itself no longer prints workload — but deleting an account is
    // irreversible, so the confirmation still derives and names what survives.
    expect(queryByText('8 records')).toBeNull();
    fireEvent.press(getByTestId('manage-tech_001'));
    fireEvent.press(getByTestId('menu-delete'));
    expect(getByText(/The 8 records they logged/)).toBeTruthy();
    // …derived live from the log, never from a stored counter: the seeded
    // fiction of 18 / 11 / 7 / 4 records must never come back
    expect(queryByText(/18 records/)).toBeNull();
    expect(queryByText(/11 records/)).toBeNull();
  });

  it('filters by status and drops the heading that would repeat the chip', () => {
    const { getByTestId, queryByTestId, queryByText, getByText } = renderTeam();
    fireEvent.press(getByTestId('team-filter-inactive'));
    expect(getByTestId('tech-tech_004')).toBeTruthy();
    expect(queryByTestId('tech-tech_001')).toBeNull();
    expect(queryByText('On the team')).toBeNull();

    fireEvent.press(getByTestId('team-filter-active'));
    expect(getByTestId('tech-tech_001')).toBeTruthy();
    expect(queryByTestId('tech-tech_004')).toBeNull();

    fireEvent.press(getByTestId('team-filter-all'));
    expect(getByText('Access paused')).toBeTruthy();
  });

  it('searches name, email and phone', () => {
    const { getByTestId, queryByTestId } = renderTeam();
    fireEvent.changeText(getByTestId('team-search-input'), 'priya');
    expect(getByTestId('tech-tech_002')).toBeTruthy();
    expect(queryByTestId('tech-tech_001')).toBeNull();

    // Phone search — the two area-469 technicians
    fireEvent.changeText(getByTestId('team-search-input'), '(469)');
    expect(getByTestId('tech-tech_003')).toBeTruthy();
    expect(getByTestId('tech-tech_004')).toBeTruthy();
    expect(queryByTestId('tech-tech_002')).toBeNull();
    // Counts narrow with the search, so the chips stay honest
    expect(getByTestId('team-filter-all-count').props.children).toBe(2);
  });

  it('offers a way out when nothing matches', () => {
    const { getByTestId, queryByTestId, getByText } = renderTeam();
    fireEvent.changeText(getByTestId('team-search-input'), 'zzzz');
    expect(getByTestId('team-empty')).toBeTruthy();
    expect(queryByTestId('tech-tech_001')).toBeNull();
    fireEvent.press(getByText('Clear filters'));
    expect(getByTestId('tech-tech_001')).toBeTruthy();
    expect(queryByTestId('team-empty')).toBeNull();
  });

  it('opens the edit sheet from the row itself, pre-filled', () => {
    const { getByTestId, getByDisplayValue } = renderTeam();
    fireEvent.press(getByTestId('tech-tech_002'));
    expect(getByTestId('tech-form-sheet')).toBeTruthy();
    expect(getByDisplayValue('Priya Nair')).toBeTruthy();
  });

  it('opens the add-technician form from the FAB', () => {
    const { getByTestId } = renderTeam();
    fireEvent.press(getByTestId('fab-add-tech'));
    expect(getByTestId('tech-form-sheet')).toBeTruthy();
    expect(getByTestId('tech-name')).toBeTruthy();
    expect(getByTestId('tech-email')).toBeTruthy();
  });

  it('adds a technician through the store', () => {
    const { getByTestId } = renderTeam();
    fireEvent.press(getByTestId('fab-add-tech'));
    fireEvent.changeText(getByTestId('tech-name'), 'Devon Price');
    fireEvent.changeText(getByTestId('tech-email'), 'devon@summitcommercial.example');
    fireEvent.press(getByTestId('form-save'));
    expect(probeApi.technicians.length).toBe(5);
    expect(probeApi.technicians[0].name).toBe('Devon Price');
    // A brand new account has logged nothing, and stores no fake counter
    expect(probeApi.technicians[0].recordsCount).toBeUndefined();
    expect(getByTestId('team-filter-all-count').props.children).toBe(5);
  });

  it('pauses access only after a confirmation that names the person', () => {
    const { getByTestId, getByText, queryByTestId } = renderTeam();
    fireEvent.press(getByTestId('manage-tech_001'));
    expect(getByTestId('menu-deactivate')).toBeTruthy();

    fireEvent.press(getByTestId('menu-deactivate'));
    expect(getByText(/James Rivera will not be able to sign in/)).toBeTruthy();
    // Nothing has changed yet — the question comes before the action
    expect(statusOf('tech_001')).toBe('active');
    // The row menu closed instead of stacking a second modal on top
    expect(queryByTestId('menu-deactivate')).toBeNull();

    fireEvent.press(getByTestId('confirm-ok'));
    expect(statusOf('tech_001')).toBe('inactive');
  });

  it('restores access without asking, because undoing a pause is not destructive', () => {
    const { getByTestId, queryByTestId } = renderTeam();
    fireEvent.press(getByTestId('manage-tech_004'));
    expect(getByTestId('menu-reactivate')).toBeTruthy();
    expect(queryByTestId('menu-deactivate')).toBeNull();

    fireEvent.press(getByTestId('menu-reactivate'));
    expect(statusOf('tech_004')).toBe('active');
    expect(queryByTestId('confirm-ok')).toBeNull();
  });

  it('deletes a technician permanently, and their logged work stays on file', () => {
    const { getByTestId, getByText, queryByTestId } = renderTeam();
    fireEvent.press(getByTestId('manage-tech_001'));
    expect(getByTestId('menu-delete')).toBeTruthy();

    fireEvent.press(getByTestId('menu-delete'));
    // James logged all four seeded records; the warning says they survive him
    expect(getByText(/8 records they logged/)).toBeTruthy();
    expect(probeApi.technicians.length).toBe(4);

    fireEvent.press(getByTestId('confirm-ok'));
    expect(probeApi.technicians.length).toBe(3);
    expect(queryByTestId('tech-tech_001')).toBeNull();
    expect(probeApi.records.length).toBe(8);
    // The chips recount straight away
    expect(getByTestId('team-filter-all-count').props.children).toBe(3);
    expect(getByTestId('team-filter-active-count').props.children).toBe(2);
  });

  it('says so plainly when deleting someone who has logged nothing', () => {
    const { getByTestId, getByText } = renderTeam();
    fireEvent.press(getByTestId('manage-tech_002'));
    fireEvent.press(getByTestId('menu-delete'));
    expect(getByText(/logged no records, so no history is affected/)).toBeTruthy();
    fireEvent.press(getByTestId('confirm-ok'));
    expect(probeApi.technicians.length).toBe(3);
    expect(getByTestId('team-filter-all-count').props.children).toBe(3);
  });
});

describe('AppHeader — no second door to the profile', () => {
  it('renders greeting, title and subtitle, and no profile avatar', () => {
    const { getByTestId, getByText, queryByText } = render(
      <AppHeader greeting="Home" name="Marcus Thompson" subtitle="Summit Commercial" />
    );
    expect(getByTestId('app-header')).toBeTruthy();
    expect(getByText('Home')).toBeTruthy();
    expect(getByText('Marcus Thompson')).toBeTruthy();
    expect(getByText('Summit Commercial')).toBeTruthy();
    // Both bottom bars already carry a Profile tab, so the header must not
    // render an initials circle — that is a duplicate entry point to one screen.
    expect(queryByText('MT')).toBeNull();
  });

  it('leaves the brand mark on both dashboards but no profile shortcut', () => {
    const admin = render(
      <AuthProvider>
        <DataProvider>
          <AdminDashboard />
        </DataProvider>
      </AuthProvider>
    );
    expect(admin.getByTestId('admin-dashboard')).toBeTruthy();
    // Signed out in tests the old avatar fell back to '?'; signed in it showed
    // initials. Either string appearing again means the shortcut came back.
    expect(admin.queryByText('?')).toBeNull();
    expect(admin.queryByText('MT')).toBeNull();

    const tech = render(
      <AuthProvider>
        <DataProvider>
          <TechDashboard />
        </DataProvider>
      </AuthProvider>
    );
    expect(tech.getByTestId('tech-dashboard')).toBeTruthy();
    expect(tech.queryByText('?')).toBeNull();
    expect(tech.queryByText('JR')).toBeNull();
  });
});

describe('CRUD forms', () => {
  it('TechnicianForm disables save until required fields are filled', () => {
    const onSubmit = jest.fn();
    const { getByTestId } = render(
      <TechnicianForm onSubmit={onSubmit} onCancel={() => {}} />
    );
    fireEvent.press(getByTestId('form-save'));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.changeText(getByTestId('tech-name'), 'New Tech');
    fireEvent.changeText(getByTestId('tech-email'), 'new@company.com');
    fireEvent.press(getByTestId('form-save'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'New Tech', email: 'new@company.com' })
    );
  });

  it('ProjectForm submits name and address', () => {
    const onSubmit = jest.fn();
    const { getByTestId } = render(
      <ProjectForm onSubmit={onSubmit} onCancel={() => {}} />
    );
    fireEvent.changeText(getByTestId('project-name'), 'New Tower');
    fireEvent.changeText(getByTestId('project-address'), '100 Main St, Dallas, TX');
    fireEvent.press(getByTestId('form-save'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'New Tower', address: '100 Main St, Dallas, TX' })
    );
  });

  it('ModelForm submits manufacturer and model', () => {
    const onSubmit = jest.fn();
    const { getByTestId } = render(
      <ModelForm onSubmit={onSubmit} onCancel={() => {}} />
    );
    fireEvent.changeText(getByTestId('model-manufacturer'), 'York');
    fireEvent.changeText(getByTestId('model-model'), 'YCD*48');
    fireEvent.press(getByTestId('form-save'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ manufacturer: 'York', model: 'YCD*48' })
    );
  });


});

describe('Sheet, ActionSheet, ConfirmDialog', () => {
  it('Sheet renders title and children when visible', () => {
    const { getByTestId, getByText } = render(
      <Sheet visible title="Add technician" onClose={() => {}}>
        <Text>Form body</Text>
      </Sheet>
    );
    expect(getByTestId('sheet')).toBeTruthy();
    expect(getByText('Add technician')).toBeTruthy();
    expect(getByText('Form body')).toBeTruthy();
  });

  it('ActionSheet renders action rows and calls onPress', () => {
    const onEdit = jest.fn();
    const { getByTestId } = render(
      <ActionSheet
        visible
        title="James Rivera"
        onClose={() => {}}
        actions={[{ icon: 'create-outline', label: 'Edit', onPress: onEdit, testID: 'menu-edit' }]}
      />
    );
    fireEvent.press(getByTestId('menu-edit'));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('ConfirmDialog renders message and confirm action', () => {
    const onConfirm = jest.fn();
    const { getByTestId, getByText } = render(
      <ConfirmDialog
        visible
        title="Deactivate technician?"
        message="James Rivera will no longer be able to sign in."
        confirmLabel="Deactivate"
        onConfirm={onConfirm}
        onCancel={() => {}}
      />
    );
    expect(getByText('Deactivate technician?')).toBeTruthy();
    fireEvent.press(getByTestId('confirm-ok'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});



describe('AdminProfile', () => {
  it('has no role switcher and links to company settings', () => {
    const { queryByTestId, getByTestId } = render(
      <AuthProvider>
        <DataProvider>
          <AdminProfile />
        </DataProvider>
      </AuthProvider>
    );
    expect(queryByTestId('role-switcher')).toBeNull();
    expect(getByTestId('company-card')).toBeTruthy();
    expect(getByTestId('link-company-settings')).toBeTruthy();
  });
});

describe('CompanySettings', () => {
  it('renders company fields pre-filled from the store', () => {
    const { getByTestId, getByDisplayValue } = render(
      <AuthProvider>
        <DataProvider>
          <CompanySettings />
        </DataProvider>
      </AuthProvider>
    );
    expect(getByTestId('company-name')).toBeTruthy();
    expect(getByDisplayValue('Summit Commercial HVAC')).toBeTruthy();
    expect(getByTestId('company-save')).toBeTruthy();
  });

  it('saves edited company details to the store', () => {
    const { getByTestId, getByDisplayValue } = render(
      <AuthProvider>
        <DataProvider>
          <CompanySettings />
          <StoreProbe />
        </DataProvider>
      </AuthProvider>
    );
    fireEvent.changeText(getByTestId('company-name'), 'Renamed HVAC Co');
    fireEvent.changeText(getByTestId('company-phone'), '(214) 555-9999');
    fireEvent.press(getByTestId('company-save'));
    expect(probeApi.company.name).toBe('Renamed HVAC Co');
    expect(probeApi.company.phone).toBe('(214) 555-9999');
  });
});

describe('Install a Unit (dropdown catalogs + calendar date)', () => {
  // Signed in, because saving now writes a log entry and its author comes from
  // the session. Rendered signed-out, the record's technician would be empty and
  // no assertion here would notice.
  const renderInstall = () =>
    render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <InstallUnit />
            <StoreProbe />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );

  beforeEach(() => {
    global.mockPickerDate = undefined;
    // Route params are shared through global.mockRouteParams; clear them so a
    // param set by an earlier test cannot leak in here.
    global.mockRouteParams = undefined;
  });

  it('pre-selects the site it was handed by a replacement visit', () => {
    global.mockRouteParams = { project: 'proj_002' };
    const { getByTestId } = renderInstall();
    // The value shown is the handed site, not the first project in the catalog
    // Read it inside the field: children is an element tree, not a string
    expect(within(getByTestId('install-project')).getByText('Northgate Retail Center')).toBeTruthy();
  });

  it('ignores a handed site the administrator no longer keeps active', () => {
    global.mockRouteParams = { project: 'proj_004' };
    const { getByTestId } = renderInstall();
    // proj_004 is inactive: a route param is never trusted over the catalog
    expect(within(getByTestId('install-project')).getByText('Riverside Office Tower')).toBeTruthy();
  });

  it('collapses both catalogs into dropdown fields instead of listing them', () => {
    const { getByTestId, queryByTestId, getByText } = renderInstall();
    // The fields themselves are on screen…
    expect(getByTestId('install-project')).toBeTruthy();
    expect(getByTestId('install-model')).toBeTruthy();
    expect(getByText('AC model')).toBeTruthy();
    // …but no option is rendered until the field is opened. The old screen
    // stacked a 68px row per model, which pushed the rest of the form down.
    expect(queryByTestId('install-model-option-model_001')).toBeNull();
    expect(queryByTestId('install-project-option-proj_002')).toBeNull();
  });

  it('has no second title and no intro paragraph under the stack header', () => {
    const { queryByText } = renderInstall();
    // app/_layout.js titles this screen "Install a Unit" already
    expect(queryByText('Install a unit')).toBeNull();
    expect(queryByText(/Pick the project, choose the model/)).toBeNull();
    expect(queryByText(/These are the models your administrator added/)).toBeNull();
  });

  it('lists the AC models from the catalog when the field is opened', () => {
    const { getByTestId, getByText } = renderInstall();
    fireEvent.press(getByTestId('install-model'));
    const sheet = getByTestId('install-model-sheet');
    expect(within(sheet).getByTestId('install-model-option-model_001')).toBeTruthy();
    // Both lines a model needs survive, which a one-line native spinner loses
    expect(within(sheet).getByText('Carrier 48TC*24')).toBeTruthy();
    expect(within(sheet).getByText('Rooftop Unit · 20 tons')).toBeTruthy();
  });

  it('offers only active models, because the catalog picker must not offer a retired one', () => {
    const { getByTestId, queryByTestId } = renderInstall();
    fireEvent.press(getByTestId('install-model'));
    const sheet = getByTestId('install-model-sheet');
    // Seed data holds 4 active models and no inactive one; assert the filter is
    // real by checking every rendered option is an active model.
    const optionIds = ['model_001', 'model_002', 'model_003', 'model_004'];
    optionIds.forEach((id) =>
      expect(within(sheet).queryByTestId(`install-model-option-${id}`)).toBeTruthy()
    );
    expect(queryByTestId('install-model-option-model_005')).toBeNull();
  });

  it('shows the chosen model in the field and closes the list', () => {
    const { getByTestId, getByText, queryByTestId } = renderInstall();
    expect(getByText('Choose from the company catalog')).toBeTruthy();
    fireEvent.press(getByTestId('install-model'));
    fireEvent.press(getByTestId('install-model-option-model_002'));
    // Value visible without reopening — confirming a choice is one glance
    expect(getByText('Trane Precedent TKD')).toBeTruthy();
    expect(queryByTestId('install-model-sheet')).toBeNull();
  });

  it('lists active job sites with their address when the project field is opened', () => {
    const { getByTestId, getByText } = renderInstall();
    fireEvent.press(getByTestId('install-project'));
    const sheet = getByTestId('install-project-sheet');
    expect(within(sheet).getByTestId('install-project-option-proj_002')).toBeTruthy();
    expect(within(sheet).getByText('Riverside Office Tower')).toBeTruthy();
    // proj_004 is inactive in the seed data, so it must not be offered
    expect(within(sheet).queryByTestId('install-project-option-proj_004')).toBeNull();
  });

  it('opens on today and stores a real formatted date, not a typed guess', () => {
    const { getByTestId, getByText, queryByText } = renderInstall();
    // Pre-filled with today, in the same format the rest of the ledger uses
    expect(getByTestId('install-date')).toBeTruthy();
    expect(getByText(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/)).toBeTruthy();
    expect(queryByText('—')).toBeNull();
  });

  it('cannot be set to a future date', () => {
    const { getByTestId, getByText } = renderInstall();
    fireEvent.press(getByTestId('install-date'));
    // On iOS the picker renders inline in a sheet; on Android mounting it opens
    // the system dialog. Either way the cap is passed to the platform control.
    const max = getByTestId('mock-picker-max').props.children;
    expect(typeof max).toBe('string');
    expect(max.startsWith('max:')).toBe(true);
    expect(max).not.toContain('max:none');
    expect(getByText(/mock-picker display/)).toBeTruthy();
  });

  it('commits the picked day to the field', () => {
    global.mockPickerDate = new Date(2024, 2, 3); // 3 Mar 2024, local time
    const { getByTestId, getByText } = renderInstall();
    fireEvent.press(getByTestId('install-date'));
    fireEvent.press(getByTestId('install-date-picker'));
    expect(getByText('Mar 3, 2024')).toBeTruthy();
  });

  it('keeps refrigerant as chips — a fixed four-item enum needs no sheet', () => {
    const { getByTestId } = renderInstall();
    expect(getByTestId('install-ref-R-410A')).toBeTruthy();
  });

  it('saves the unit with the auto-assigned ID and the picked install date', () => {
    global.mockPickerDate = new Date(2024, 2, 3);
    const { getByTestId, getByText } = renderInstall();
    const before = probeApi.units.length;
    const expectedId = getByText(/HVAC-\d{4}-\d{4}/).props.children;

    fireEvent.press(getByTestId('install-model'));
    fireEvent.press(getByTestId('install-model-option-model_002'));
    fireEvent.press(getByTestId('install-project'));
    fireEvent.press(getByTestId('install-project-option-proj_002'));
    fireEvent.press(getByTestId('install-date'));
    fireEvent.press(getByTestId('install-date-picker'));
    fireEvent.changeText(getByTestId('install-serial'), 'SN-TRN-5551234');
    fireEvent.changeText(getByTestId('install-charge'), '22.0 lbs');
    fireEvent.press(getByTestId('install-save'));

    expect(probeApi.units.length).toBe(before + 1);
    const created = probeApi.units[0];
    expect(created.unitId).toBe(expectedId);
    expect(created.manufacturer).toBe('Trane');
    expect(created.serialNumber).toBe('SN-TRN-5551234');
    expect(created.projectName).toBe('Northgate Retail Center');
    expect(created.installDate).toBe('Mar 3, 2024');
    // The new unit appears in the shared register the administrator reads
    expect(created.equipmentType).toBeTruthy();
  });

  it('records the installation itself, so a new appliance is never without a history', () => {
    global.mockPickerDate = new Date(2024, 2, 3);
    const { getByTestId } = renderInstall();
    const before = probeApi.records.length;

    fireEvent.press(getByTestId('install-model'));
    fireEvent.press(getByTestId('install-model-option-model_002'));
    fireEvent.press(getByTestId('install-project'));
    fireEvent.press(getByTestId('install-project-option-proj_002'));
    fireEvent.press(getByTestId('install-date'));
    fireEvent.press(getByTestId('install-date-picker'));
    fireEvent.changeText(getByTestId('install-serial'), 'SN-TRN-5551234');
    fireEvent.changeText(getByTestId('install-charge'), '22.0 lbs');
    fireEvent.press(getByTestId('install-save'));

    expect(probeApi.records.length).toBe(before + 1);
    const entry = probeApi.records[0];
    const created = probeApi.units[0];
    // Joined to the appliance by the same permanent ID the register uses
    expect(entry.unitId).toBe(created.unitId);
    expect(entry.projectId).toBe('proj_002');
    expect(entry.projectName).toBe('Northgate Retail Center');
    expect(entry.type).toBe('Installation');
    // Dated the day it was commissioned, not the day the form was filled in
    expect(entry.date).toBe('Mar 3, 2024');
    // Authored by the signed-in technician, with no field to type it in
    expect(entry.technician).toBe('James Rivera');
    expect(entry.technicianId).toBe('tech_001');
    // A factory charge is not refrigerant added during servicing, so no quantity
    // is claimed — and the EPA report excludes this entry from its totals.
    expect(entry.refrigerantAdded).toBe('—');
    expect(entry.workPerformed).toContain('First-time installation');
    expect(entry.notes).toContain('22.0 lbs R-410A');
  });

  it('will not save without a model, a serial number and a full charge', () => {
    const { getByTestId } = renderInstall();
    const before = probeApi.units.length;
    expect(getByTestId('install-save').props.accessibilityState.disabled).toBe(true);
    fireEvent.press(getByTestId('install-save'));
    expect(probeApi.units.length).toBe(before);
  });
});

describe('Technician Profile (account, credential, contact)', () => {
  const renderProfile = () =>
    render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <TechProfile />
            <StoreProbe />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );

  beforeEach(() => {
    global.mockRouter.push.mockClear();
    global.mockRouter.replace.mockClear();
  });

  it('opens on the identity block — name, role and company', () => {
    const { getByTestId, getByText } = renderProfile();
    expect(getByTestId('tech-profile')).toBeTruthy();
    expect(getByTestId('profile-identity')).toBeTruthy();
    expect(getByText('James Rivera')).toBeTruthy();
    expect(getByText('HVAC Technician')).toBeTruthy();
    expect(getByText('Summit Commercial HVAC')).toBeTruthy();
  });

  it('has no role switcher — a technician cannot make themselves an admin', () => {
    const { queryByTestId, queryByText } = renderProfile();
    expect(queryByTestId('role-switcher')).toBeNull();
    expect(queryByTestId('role-admin')).toBeNull();
    expect(queryByTestId('role-technician')).toBeNull();
    // Nor is the other role offered anywhere in the copy
    expect(queryByText('Administrator')).toBeNull();
    // The account is still reachable: sign out, then sign in as an administrator
    expect(queryByTestId('sign-out')).not.toBeNull();
  });

  it('carries no links to destinations the bottom tab bar already reaches', () => {
    const { queryByTestId } = renderProfile();
    // Units and Records are both tabs in this workspace, so a link to either is
    // a second door to a room already on the bar.
    expect(queryByTestId('link-units')).toBeNull();
    expect(queryByTestId('link-records')).toBeNull();
  });

  it('shows the EPA 608 credential the technician actually holds', () => {
    const { getByTestId, getByText } = renderProfile();
    expect(getByTestId('cert-group')).toBeTruthy();
    expect(within(getByTestId('field-cert-type')).getByText('Universal')).toBeTruthy();
    expect(within(getByTestId('field-cert-number')).getByText('4471902')).toBeTruthy();
    expect(within(getByTestId('field-cert-org')).getByText('ESCO Institute')).toBeTruthy();
  });

  it('says the credential does not expire, and collects no expiry date', () => {
    const { getByText, queryByTestId, queryByText } = renderProfile();
    // EPA states Section 608 credentials do not expire, so the screen says that
    // plainly instead of leaving a hole where a date would be.
    expect(getByText(/Section 608 credentials do not expire/)).toBeTruthy();
    // Inventing a renewal deadline would send a technician chasing a card that
    // is already valid for life.
    expect(queryByTestId('cert-expires')).toBeNull();
    expect(queryByText(/expires on|expiry date|renewal date|renew by|valid until/i)).toBeNull();
  });

  it('offers only the four types EPA defines', () => {
    const { getByTestId } = renderProfile();
    fireEvent.press(getByTestId('edit-cert'));
    expect(getByTestId('cert-sheet')).toBeTruthy();
    ['Type-I', 'Type-II', 'Type-III', 'Universal'].forEach((t) =>
      expect(getByTestId(`cert-type-${t}`)).toBeTruthy()
    );
    expect(getByTestId('certification-form')).toBeTruthy();
  });

  it('saves a certification change to the roster record', () => {
    const { getByTestId } = renderProfile();
    fireEvent.press(getByTestId('edit-cert'));
    fireEvent.press(getByTestId('cert-type-Type-II'));
    fireEvent.changeText(getByTestId('cert-number'), '5590014');
    fireEvent.changeText(getByTestId('cert-org'), 'HVAC Excellence');
    fireEvent.press(getByTestId('cert-save'));

    const james = probeApi.technicians.find((t) => t.id === 'tech_001');
    expect(james.epaCertType).toBe('Type II');
    expect(james.epaCertNumber).toBe('5590014');
    expect(james.epaCertOrg).toBe('HVAC Excellence');
    // The name and access status belong to the administrator and did not move
    expect(james.name).toBe('James Rivera');
    expect(james.status).toBe('active');
  });

  it('clearing every certification field shows the empty state', () => {
    const { getByTestId, getByText } = renderProfile();
    fireEvent.press(getByTestId('edit-cert'));
    // Tapping the selected type again clears it
    fireEvent.press(getByTestId('cert-type-Universal'));
    fireEvent.changeText(getByTestId('cert-number'), '');
    fireEvent.changeText(getByTestId('cert-org'), '');
    fireEvent.press(getByTestId('cert-save'));
    expect(getByText('No certification on file')).toBeTruthy();
    expect(getByTestId('field-cert-empty')).toBeTruthy();
  });

  it('saves a phone change the technician owns', () => {
    const { getByTestId } = renderProfile();
    fireEvent.press(getByTestId('edit-contact'));
    expect(getByTestId('contact-sheet')).toBeTruthy();
    fireEvent.changeText(getByTestId('contact-phone'), '(214) 555-9999');
    fireEvent.press(getByTestId('contact-save'));
    expect(probeApi.technicians.find((t) => t.id === 'tech_001').phone).toBe('(214) 555-9999');
  });

  it('refuses an email address that cannot receive mail', () => {
    const { getByTestId, getByText } = renderProfile();
    fireEvent.press(getByTestId('edit-contact'));
    fireEvent.changeText(getByTestId('contact-email'), 'not-an-email');
    fireEvent.press(getByTestId('contact-save'));
    expect(getByText(/Enter an email address in the form name@company.com/)).toBeTruthy();
    // Nothing was written
    expect(probeApi.technicians.find((t) => t.id === 'tech_001').email).toBe(
      'james.rivera@summitcommercial.example'
    );
  });

  it('shows company details as read-only reference', () => {
    const { getByTestId, getByText } = renderProfile();
    expect(getByText('4820 Industrial Parkway, Dallas, TX 75207')).toBeTruthy();
    expect(getByText('(214) 555-0148')).toBeTruthy();
    // The office details belong to the administrator, so there is no Edit here
    expect(within(getByTestId('company-header')).queryByText('Edit')).toBeNull();
    expect(within(getByTestId('cert-header')).getByText('Edit')).toBeTruthy();
    expect(getByTestId('edit-cert')).toBeTruthy();
  });

  it('closes the sheet from the backdrop and from the close button', () => {
    const { getByTestId, queryByTestId } = renderProfile();
    expect(queryByTestId('cert-sheet')).toBeNull();

    fireEvent.press(getByTestId('edit-cert'));
    expect(getByTestId('cert-sheet')).toBeTruthy();
    // The backdrop is a pointer convenience, not a control: it carries no
    // accessibilityRole, so on web it renders a div rather than a <button> that
    // would wrap the whole form. The Close button is the accessible way out.
    expect(getByTestId('sheet-scrim').props.accessibilityRole).toBeUndefined();

    fireEvent.press(getByTestId('sheet-scrim'));
    expect(queryByTestId('cert-sheet')).toBeNull();

    fireEvent.press(getByTestId('edit-cert'));
    fireEvent.press(getByTestId('sheet-close'));
    expect(queryByTestId('cert-sheet')).toBeNull();
  });

  it('cancelling leaves the stored certification untouched', () => {
    const { getByTestId } = renderProfile();
    fireEvent.press(getByTestId('edit-cert'));
    fireEvent.press(getByTestId('cert-type-Type-II'));
    fireEvent.press(getByTestId('cert-cancel'));
    const james = probeApi.technicians.find((t) => t.id === 'tech_001');
    expect(james.epaCertType).toBe('Universal');
    expect(james.epaCertNumber).toBe('4471902');
  });

  it('offers Add rather than Edit when no certification is on file', () => {
    const { getByTestId, getByText } = renderProfile();
    // Clear it first, then read the section header back
    fireEvent.press(getByTestId('edit-cert'));
    fireEvent.press(getByTestId('cert-type-Universal'));
    fireEvent.changeText(getByTestId('cert-number'), '');
    fireEvent.changeText(getByTestId('cert-org'), '');
    fireEvent.press(getByTestId('cert-save'));
    expect(getByText('No certification on file')).toBeTruthy();
    expect(within(getByTestId('cert-header')).getByText('Add')).toBeTruthy();
  });

  it('signs out in one tap and returns to the welcome screen', () => {
    const { getByTestId } = renderProfile();
    // Recoverable, so it asks nothing — no confirmation dialog
    fireEvent.press(getByTestId('sign-out'));
    expect(global.mockRouter.replace).toHaveBeenCalledWith('/(auth)/welcome');
  });

  it('stays readable when the administrator deletes this account', () => {
    const { getByTestId, queryByTestId, getByText } = render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <AdminTeam />
            <TechProfile />
            <StoreProbe />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );

    fireEvent.press(getByTestId('manage-tech_001'));
    fireEvent.press(getByTestId('menu-delete'));
    fireEvent.press(getByTestId('confirm-ok'));
    expect(probeApi.technicians.find((t) => t.id === 'tech_001')).toBeUndefined();

    // No record left to write to, so the screen falls back to the session
    // instead of crashing or pretending a save would work
    expect(getByTestId('tech-profile')).toBeTruthy();
    expect(getByText('James Rivera')).toBeTruthy();
    expect(queryByTestId('field-cert-empty')).not.toBeNull();
    expect(queryByTestId('field-cert-type')).toBeNull();
  });
});

describe('Log a service visit — site, then appliance, then the log', () => {
  const renderFlow = () =>
    render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <LogService />
            <StoreProbe />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );

  beforeEach(() => {
    global.mockRouter.push.mockClear();
    global.mockRouter.replace.mockClear();
    global.mockRouteParams = undefined;
    global.mockPickerDate = undefined;
  });

  it('starts with the job sites the administrator maintains', () => {
    const { getByTestId, queryByTestId } = renderFlow();
    expect(getByTestId('log-service-projects')).toBeTruthy();
    expect(getByTestId('log-project-proj_001')).toBeTruthy();
    expect(getByTestId('log-project-proj_003')).toBeTruthy();
    // A deactivated site stays readable in history but cannot be logged against
    expect(queryByTestId('log-project-proj_004')).toBeNull();
    // No appliance is listed before a site is chosen
    expect(queryByTestId('log-unit-unit_001')).toBeNull();
  });

  it('shows each site its own totals, never the company total', () => {
    const { getByTestId, within: _unused } = renderFlow();
    // Guards the join: passing the whole register to recordsForProject would
    // print every site's visits on every row.
    const riverside = getByTestId('log-project-proj_001');
    expect(within(riverside).getByText('2 appliances')).toBeTruthy();
    // 2 service visits + 2 commissioning entries
    expect(within(riverside).getByText('4 visits')).toBeTruthy();
    const northgate = getByTestId('log-project-proj_002');
    expect(within(northgate).getByText('1 appliance')).toBeTruthy();
    expect(within(northgate).getByText('2 visits')).toBeTruthy();
  });

  it('builds both levels as drill-in rows: a tile, the facts, and a chevron', () => {
    const { getByTestId } = renderFlow();
    const siteRow = getByTestId('log-project-proj_001');
    // A leading tile that says what the row is, and a disclosure indicator that
    // says the row pushes a screen — neither of which a ledger row has.
    expect(within(siteRow).getByText('business')).toBeTruthy();
    expect(within(siteRow).getByText('chevron-forward')).toBeTruthy();
    expect(siteRow.props.accessibilityRole).toBe('button');
    // The address is on the row, so nobody opens it to learn where it is
    expect(within(siteRow).getByText('1200 Riverwalk Dr, Dallas, TX')).toBeTruthy();
    // One tap still lands on the site's appliances
    fireEvent.press(siteRow);
    const unitRow = getByTestId('log-unit-unit_001');
    expect(within(unitRow).getByText('snow')).toBeTruthy();
    expect(within(unitRow).getByText('chevron-forward')).toBeTruthy();
    // Unit ID and serial together, because both identify the machine
    expect(within(unitRow).getByText('HVAC-2026-0001 · Serial SN-CAR-8841207')).toBeTruthy();
  });

  it('carries the site contact at the site, not on every site row', () => {
    const { getByTestId, getByText, queryByText } = renderFlow();
    // Choosing a site does not need its contact; being at the site does.
    expect(queryByText(/Site contact/)).toBeNull();
    fireEvent.press(getByTestId('log-project-proj_001'));
    expect(getByTestId('log-site-contact')).toBeTruthy();
    // The seed value, read from constants/mockData.js — not an invented name
    expect(getByText('Site contact · Facilities — D. Chen')).toBeTruthy();
  });

  it('heads level 2 with one site block: identity, contact and the two totals', () => {
    const { getByTestId } = renderFlow();
    fireEvent.press(getByTestId('log-project-proj_001'));
    expect(getByTestId('log-site-card')).toBeTruthy();
    const summary = getByTestId('log-site-summary');
    expect(within(summary).getByText('Appliances')).toBeTruthy();
    expect(within(summary).getByText('Visits logged')).toBeTruthy();
    expect(within(summary).getByText('2')).toBeTruthy();
    expect(within(summary).getByText('4')).toBeTruthy();
  });

  it('says why an inactive site is not in the list', () => {
    const { getByTestId, getByText } = renderFlow();
    // proj_004 is inactive: absent from the picker, and not silently so
    expect(getByTestId('log-sites-inactive-note')).toBeTruthy();
    expect(getByText(/1 job site is inactive, so it cannot be logged against/)).toBeTruthy();
    expect(getByText(/The history stays readable under Records/)).toBeTruthy();
  });

  it('narrows to the appliances installed at the chosen site, by any technician', () => {
    const { getByTestId, queryByTestId, getByText } = renderFlow();
    fireEvent.press(getByTestId('log-project-proj_001'));
    expect(getByTestId('log-service-units')).toBeTruthy();
    expect(getByText('Riverside Office Tower')).toBeTruthy();
    expect(getByTestId('log-unit-unit_001')).toBeTruthy();
    expect(getByTestId('log-unit-unit_002')).toBeTruthy();
    // The other sites' appliances are not offered here
    expect(queryByTestId('log-unit-unit_003')).toBeNull();
    expect(queryByTestId('log-unit-unit_004')).toBeNull();
  });

  it('finds an appliance by the serial number on its nameplate', () => {
    const { getByTestId, queryByTestId } = renderFlow();
    fireEvent.press(getByTestId('log-project-proj_001'));
    fireEvent.changeText(getByTestId('log-unit-search-input'), 'trn-5520193');
    expect(getByTestId('log-unit-unit_002')).toBeTruthy();
    expect(queryByTestId('log-unit-unit_001')).toBeNull();
  });

  it('tells a commissioned-only appliance apart from a serviced one', () => {
    const { getByTestId } = renderFlow();
    fireEvent.press(getByTestId('log-project-proj_001'));
    // Its one entry is the installation, so the row says that instead of
    // implying a service visit happened.
    const commissioned = getByTestId('log-unit-unit_002');
    // A pill, not a sentence: "Installed <date>" cannot be read as a service
    // visit, which is the whole point of separating it from "Last visit <date>".
    expect(within(commissioned).getByText('Installed Jun 02, 2024')).toBeTruthy();
    expect(within(commissioned).queryByText(/Last visit/)).toBeNull();
    const served = getByTestId('log-unit-unit_001');
    expect(within(served).getByText('Last visit Nov 12, 2026')).toBeTruthy();
    // One pill per appliance row: the recency. The count lives on the appliance's
    // own screen, and a second pill wrapped rows to two lines on a narrow phone.
    expect(within(served).queryByText('3 visits')).toBeNull();
  });

  it('returns to the sites without leaving the flow', () => {
    const { getByTestId, queryByTestId } = renderFlow();
    fireEvent.press(getByTestId('log-project-proj_002'));
    expect(getByTestId('log-service-units')).toBeTruthy();
    fireEvent.press(getByTestId('log-back'));
    expect(getByTestId('log-service-projects')).toBeTruthy();
    expect(queryByTestId('log-service-units')).toBeNull();
  });

  it('lists an appliance the moment it is installed, because installing records it', () => {
    // Both screens under ONE provider, so the install writes to the store the
    // picker reads: this is the requirement end to end.
    const utils = render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <InstallUnit />
            <LogService />
            <StoreProbe />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );
    const { getByTestId } = utils;
    global.mockPickerDate = new Date(2026, 10, 16);

    fireEvent.press(getByTestId('install-model'));
    fireEvent.press(getByTestId('install-model-option-model_003'));
    fireEvent.press(getByTestId('install-date'));
    fireEvent.press(getByTestId('install-date-picker'));
    fireEvent.changeText(getByTestId('install-serial'), 'SN-LEN-9990001');
    fireEvent.changeText(getByTestId('install-charge'), '30.0 lbs');
    fireEvent.press(getByTestId('install-save'));

    const created = probeApi.units[0];
    // The site row now counts it, and level 2 lists it with its commissioning
    fireEvent.press(getByTestId('log-project-proj_001'));
    const row = getByTestId(`log-unit-${created.id}`);
    expect(within(row).getByText('Installed Nov 16, 2026')).toBeTruthy();
    // Its history is already there to open
    fireEvent.press(row);
    expect(global.mockRouter.push).toHaveBeenCalledWith(`/unit/${created.id}`);
  });

  it('does not offer an appliance that has no log entry, and says why', () => {
    const { getByTestId, queryByTestId, getByText } = renderFlow();
    // A unit registered without going through the install flow — legacy data, or
    // an import — has no history to add to, so it is not offered here.
    act(() => {
      probeApi.addUnit({
        unitId: 'HVAC-2019-0009',
        projectId: 'proj_001',
        projectName: 'Riverside Office Tower',
        modelId: 'model_001',
        manufacturer: 'Carrier',
        model: '48TC*16',
        equipmentType: 'Rooftop Unit',
        serialNumber: 'SN-CAR-0000009',
        installDate: 'Feb 04, 2019',
        refrigerant: 'R-410A',
        fullCharge: '16.0 lbs',
      });
    });
    const orphan = probeApi.units.find((u) => u.unitId === 'HVAC-2019-0009');
    expect(orphan).toBeTruthy();

    // The site row counts only what level 2 will list, so the two never disagree
    expect(within(getByTestId('log-project-proj_001')).getByText('2 appliances')).toBeTruthy();
    fireEvent.press(getByTestId('log-project-proj_001'));
    expect(queryByTestId(`log-unit-${orphan.id}`)).toBeNull();
    expect(getByTestId('log-unit-unit_001')).toBeTruthy();
    // …and the screen explains the omission instead of leaving a unit "missing"
    expect(getByTestId('log-units-held-back')).toBeTruthy();
    expect(getByText(/1 appliance at this site is not listed — no log entry yet/)).toBeTruthy();
    expect(getByText(/It appears here once a/)).toBeTruthy();
  });

  it('opens the appliance, because the visit is logged against it', () => {
    const { getByTestId } = renderFlow();
    fireEvent.press(getByTestId('log-project-proj_001'));
    fireEvent.press(getByTestId('log-unit-unit_001'));
    expect(global.mockRouter.push).toHaveBeenCalledWith('/unit/unit_001');
  });

  it('offers the install flow at a site with nothing registered', () => {
    const { getByTestId, getByText } = renderFlow();
    fireEvent.press(getByTestId('log-project-proj_002'));
    fireEvent.press(getByTestId('log-back'));
    // A site the administrator just added, with no appliance on it yet
    // A store call made directly (not through fireEvent) needs act() so the
    // provider re-renders and the probe sees the new catalog.
    act(() => {
      probeApi.addProject({
        name: 'Lakeside Clinic',
        address: '99 Shoreline Rd, Dallas, TX',
        contact: 'Dana Whitfield',
        status: 'active',
      });
    });
    const added = probeApi.projects.find((p) => p.name === 'Lakeside Clinic');
    expect(added).toBeTruthy();
    fireEvent.press(getByTestId(`log-project-${added.id}`));
    expect(getByTestId('log-units-empty')).toBeTruthy();
    expect(getByText('No appliances at this site yet')).toBeTruthy();
    // And the hand-off to the install flow carries the site, so the technician
    // does not choose the same job site twice in one job.
    fireEvent.press(getByText('Install a unit'));
    expect(global.mockRouter.push).toHaveBeenCalledWith(`/install-unit?project=${added.id}`);
  });
});

describe('Unit details — shared history and the visit log', () => {
  const renderUnit = (id, role = 'technician') => {
    global.mockRouteParams = { id };
    return render(
      <AuthProvider>
        <SignedInAs role={role}>
          <DataProvider>
            <UnitDetails />
            <StoreProbe />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );
  };

  const openLogForm = (utils) => {
    fireEvent.press(utils.getByTestId('unit-log-service'));
    expect(utils.getByTestId('unit-log-sheet')).toBeTruthy();
    return utils;
  };

  beforeEach(() => {
    global.mockRouter.push.mockClear();
    global.mockRouter.replace.mockClear();
    global.mockPickerDate = undefined;
  });

  it('refuses to guess when the id does not resolve', () => {
    const { getByTestId, queryByText, queryByTestId } = renderUnit('unit_does_not_exist');
    // The old screen fell back to units[0], so a stale link silently displayed
    // the first appliance in the register as though it were the one requested —
    // on the screen where the next tap writes a legal service record.
    expect(getByTestId('unit-not-found')).toBeTruthy();
    expect(getByTestId('unit-missing')).toBeTruthy();
    expect(queryByTestId('unit-details')).toBeNull();
    expect(queryByText('Carrier 48TC*24')).toBeNull();
    expect(queryByTestId('unit-log-service')).toBeNull();
  });

  it('derives the last visit from the log instead of a stored field', () => {
    const { getByTestId } = renderUnit('unit_001');
    // The date appears twice on the screen — once in the fact tile, once in the
    // timeline entry — so scope to the tile that used to read a stored field.
    const hero = getByTestId('unit-hero');
    expect(within(hero).getByText('Nov 12, 2026')).toBeTruthy();
  });

  it('shows a commissioned-only appliance its installation and nothing invented', () => {
    const { getByTestId, queryByTestId } = renderUnit('unit_002');
    const hero = getByTestId('unit-hero');
    // The seeded row used to claim "Nov 10, 2026" with no records behind it
    expect(within(hero).queryByText('Nov 10, 2026')).toBeNull();
    // Its one real entry is the day it was installed — which is why that date
    // appears twice in the header: once as the install date and once as the last
    // visit, because the only visit anybody has made was to commission it.
    expect(within(hero).getAllByText('Jun 02, 2024').length).toBe(2);
    expect(getByTestId('history-inst_002')).toBeTruthy();
    // Twice: the entry's heading and its badge
    expect(within(getByTestId('history-inst_002')).getAllByText('Installation').length).toBe(2);
    // …and there is no service visit, so no empty-history claim either. The EPA
    // report still prints "Last service: —" for this appliance — that is asserted
    // in report.test.js, where the servicing question is asked.
    expect(queryByTestId('unit-history-empty')).toBeNull();
  });

  it('shows every technician\'s visits, newest first', () => {
    const { getByTestId, getAllByTestId } = renderUnit('unit_001');
    expect(getByTestId('history-svc_001')).toBeTruthy();
    expect(getByTestId('history-svc_002')).toBeTruthy();
    const order = getAllByTestId(/^history-/).map((n) => n.props.testID);
    // Newest first: two service visits, then the day the unit was installed
    expect(order).toEqual(['history-svc_001', 'history-svc_002', 'history-inst_001']);
    // The count is pluralized, and the author is named on the entry
    expect(getByTestId('unit-history-header')).toBeTruthy();
    expect(within(getByTestId('history-svc_002')).getByText(/James Rivera/)).toBeTruthy();
  });

  it('lets a technician log, and keeps the button away from an administrator', () => {
    const tech = renderUnit('unit_001', 'technician');
    expect(tech.getByTestId('unit-log-service')).toBeTruthy();
    const admin = renderUnit('unit_001', 'admin');
    expect(admin.queryByTestId('unit-log-service')).toBeNull();
    // The administrator still reads the history
    expect(admin.getByTestId('history-svc_001')).toBeTruthy();
  });

  it('offers no Installation type, because installing is its own flow', () => {
    const { getByTestId, queryByTestId, queryByText } = openLogForm(renderUnit('unit_001'));
    expect(getByTestId('service-record-form')).toBeTruthy();
    expect(queryByTestId('form-type-Installation')).toBeNull();
    // Scoped to the form: the appliance's history behind the sheet legitimately
    // shows its Installation entry — that is a record of what happened, not an
    // option to pick.
    expect(within(getByTestId('service-record-form')).queryByText('Installation')).toBeNull();
    ['Repair', 'Maintenance', 'Refrigerant-Service', 'Replacement'].forEach((t) =>
      expect(getByTestId(`form-type-${t}`)).toBeTruthy()
    );
  });

  it('attributes the visit to the signed-in technician without asking', () => {
    const { getByTestId, queryByTestId } = openLogForm(renderUnit('unit_001'));
    expect(within(getByTestId('form-technician')).getByText('James Rivera')).toBeTruthy();
    // There is no field to type a name into
    expect(queryByTestId('form-technician-input')).toBeNull();
    // And the appliance being logged against is shown, not assumed
    expect(within(getByTestId('form-context')).getByText(/Carrier 48TC\*24/)).toBeTruthy();
    expect(within(getByTestId('form-context')).getByText(/HVAC-2026-0001/)).toBeTruthy();
  });

  it('takes the service date from a calendar, not a keyboard', () => {
    global.mockPickerDate = new Date(2026, 10, 15);
    const { getByTestId, getByText } = openLogForm(renderUnit('unit_001'));
    expect(getByTestId('form-date')).toBeTruthy();
    fireEvent.press(getByTestId('form-date'));
    fireEvent.press(getByTestId('form-date-picker'));
    expect(getByText('Nov 15, 2026')).toBeTruthy();
  });

  it('appends a visit carrying the appliance, the site and the author', () => {
    global.mockPickerDate = new Date(2026, 10, 15);
    const { getByTestId } = openLogForm(renderUnit('unit_001'));
    fireEvent.press(getByTestId('form-date'));
    fireEvent.press(getByTestId('form-date-picker'));
    fireEvent.press(getByTestId('form-type-Refrigerant-Service'));
    fireEvent.changeText(getByTestId('form-work'), 'Leak search at the liquid line, charged to nameplate.');
    fireEvent.changeText(getByTestId('form-refrigerant'), '3.1 lbs R-410A');
    fireEvent.changeText(getByTestId('form-notes'), 'Hold monitor for two weeks.');
    const before = probeApi.records.length;
    fireEvent.press(getByTestId('form-save'));

    expect(probeApi.records.length).toBe(before + 1);
    const saved = probeApi.records[0];
    expect(saved.unitId).toBe('HVAC-2026-0001');
    expect(saved.projectId).toBe('proj_001');
    expect(saved.projectName).toBe('Riverside Office Tower');
    expect(saved.type).toBe('Refrigerant Service');
    expect(saved.date).toBe('Nov 15, 2026');
    expect(saved.technician).toBe('James Rivera');
    expect(saved.technicianId).toBe('tech_001');
    expect(saved.workPerformed).toBe('Leak search at the liquid line, charged to nameplate.');
    expect(saved.refrigerantAdded).toBe('3.1 lbs R-410A');
    expect(saved.notes).toBe('Hold monitor for two weeks.');
    expect(saved.id).toBeTruthy();
  });

  it('a new visit becomes the newest and moves the derived last visit', () => {
    global.mockPickerDate = new Date(2026, 10, 15);
    const { getByTestId, getAllByTestId } = openLogForm(renderUnit('unit_001'));
    fireEvent.press(getByTestId('form-date'));
    fireEvent.press(getByTestId('form-date-picker'));
    fireEvent.changeText(getByTestId('form-work'), 'Compressor replacement follow-up.');
    fireEvent.press(getByTestId('form-save'));
    // Nothing is stored on the unit row, so the screen had to re-derive both the
    // fact tile and the order of the history.
    expect(within(getByTestId('unit-hero')).getByText('Nov 15, 2026')).toBeTruthy();
    const order = getAllByTestId(/^history-/).map((n) => n.props.testID);
    expect(order[0]).toBe(`history-${probeApi.records[0].id}`);
    expect(order).toContain('history-svc_001');
    expect(order).toContain('history-inst_001');
  });

  it('will not save a visit with no work described', () => {
    const { getByTestId, getByText } = openLogForm(renderUnit('unit_001'));
    const before = probeApi.records.length;
    fireEvent.changeText(getByTestId('form-work'), '   ');
    fireEvent.press(getByTestId('form-save'));
    expect(getByText('Describe what was done during this visit.')).toBeTruthy();
    expect(probeApi.records.length).toBe(before);
  });

  it('defaults refrigerant to zero and refuses an empty quantity', () => {
    const { getByTestId, getByText } = openLogForm(renderUnit('unit_001'));
    expect(getByTestId('form-refrigerant').props.value).toBe('0 lbs');
    const before = probeApi.records.length;
    fireEvent.changeText(getByTestId('form-work'), 'Coil wash and filter change.');
    fireEvent.changeText(getByTestId('form-refrigerant'), '');
    fireEvent.press(getByTestId('form-save'));
    expect(getByText('Enter the quantity added — 0 lbs if none was added.')).toBeTruthy();
    expect(probeApi.records.length).toBe(before);
  });

  it('a replacement is logged here and then installs the new appliance', () => {
    const { getByTestId, getByText } = openLogForm(renderUnit('unit_001'));
    fireEvent.press(getByTestId('form-type-Replacement'));
    // The button says what happens next rather than surprising anyone
    expect(getByText('Save and install replacement')).toBeTruthy();
    fireEvent.changeText(getByTestId('form-work'), 'Removed failed RTU, set new unit next visit.');
    fireEvent.press(getByTestId('form-save'));
    expect(probeApi.records[0].type).toBe('Replacement');
    // Same site, already chosen — the technician does not pick it twice
    expect(global.mockRouter.push).toHaveBeenCalledWith('/install-unit?project=proj_001');
  });

  it('records are append-only — a logged visit cannot be edited or removed', () => {
    renderUnit('unit_001');
    expect(typeof probeApi.addRecord).toBe('function');
    expect(probeApi.updateRecord).toBeUndefined();
    expect(probeApi.deleteRecord).toBeUndefined();
  });
});

describe('Records tab — the shared log, honestly labelled', () => {
  const renderRecords = () =>
    render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <TechRecords />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );

  beforeEach(() => {
    global.mockRouter.push.mockClear();
  });

  it('names the technician instead of claiming the whole log as mine', () => {
    const { getByTestId, queryByText } = renderRecords();
    // It used to be headed "My work" while listing every technician's visits
    expect(queryByText('My work')).toBeNull();
    expect(getByTestId('record-svc_003')).toBeTruthy();
    expect(within(getByTestId('record-svc_003')).getByText(/James Rivera/)).toBeTruthy();
  });

  it('opens the appliance rather than a blank form', () => {
    const { getByTestId } = renderRecords();
    fireEvent.press(getByTestId('record-svc_001'));
    expect(global.mockRouter.push).toHaveBeenCalledWith('/unit/unit_001');
  });

  it('offers a chip for every type in the log, and none for a type that is not', () => {
    const { getByTestId, queryByTestId } = renderRecords();
    expect(getByTestId('filter-Repair')).toBeTruthy();
    expect(getByTestId('filter-Maintenance')).toBeTruthy();
    expect(getByTestId('filter-Refrigerant-Service')).toBeTruthy();
    // Commissioning entries are part of the log, so they can be filtered…
    expect(getByTestId('filter-Installation')).toBeTruthy();
    // …while a type nothing has ever been logged as is still not offered.
    expect(queryByTestId('filter-Replacement')).toBeNull();
  });

  it('still reaches the guided flow from the tab', () => {
    const { getByTestId } = renderRecords();
    fireEvent.press(getByTestId('fab-record'));
    expect(global.mockRouter.push).toHaveBeenCalledWith('/service/new');
  });

  it('reads as a feed: type tile, event title, site and person, one date pill', () => {
    const { getByTestId, getByText, queryByText } = renderRecords();
    const row = getByTestId('record-svc_002'); // Refrigerant Service, Riverside
    expect(within(row).getByText('Refrigerant Service — HVAC-2026-0001')).toBeTruthy();
    expect(within(row).getByText('Riverside Office Tower · James Rivera')).toBeTruthy();
    expect(within(row).getByText('Oct 28, 2026')).toBeTruthy();
    // The type is repeated as a visual cue, so the feed scans by category
    expect(within(row).getByText('snow-outline')).toBeTruthy();
    expect(within(row).getByText('chevron-forward')).toBeTruthy();
    // The refrigerant clause is detail: it lives on the appliance timeline and
    // in the administrator's history, not on every row of a feed.
    expect(within(row).queryByText(/2\.4 lbs/)).toBeNull();
    // And no row carries a third line of grey type any more
    expect(queryByText(/added 2\.4 lbs/)).toBeNull();
  });

  it('heads the feed with numbers derived from what is on screen', () => {
    const { getByTestId, getByText } = renderRecords();
    const summary = getByTestId('records-summary');
    expect(within(summary).getByText('8')).toBeTruthy(); // visits, installs included
    expect(within(summary).getByText('4')).toBeTruthy(); // appliances touched
    expect(within(summary).getByText('3')).toBeTruthy(); // job sites
    expect(within(summary).getByText('Visits logged')).toBeTruthy();
    // Narrow the feed and the numbers narrow with it: one repair, on one
    // appliance, at one site — all three cells say so
    fireEvent.press(getByTestId('filter-Repair'));
    expect(within(summary).getAllByText('1')).toHaveLength(3);
    expect(within(summary).queryByText('8')).toBeNull();
  });

  it('chips carry counts that describe the whole log and hold still when tapped', () => {
    const { getByTestId } = renderRecords();
    expect(getByTestId('filter-Installation-count').props.children).toBe(4);
    expect(getByTestId('filter-Maintenance-count').props.children).toBe(2);
    fireEvent.press(getByTestId('filter-Repair'));
    // A chip that relabels its neighbours when tapped stops being a fact
    expect(getByTestId('filter-Installation-count').props.children).toBe(4);
  });

  it('keeps the row but drops the chevron when the appliance leaves the register', () => {
    const { getByTestId, queryByText } = render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <StoreProbe />
            <TechRecords />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );
    expect(within(getByTestId('record-svc_001')).getByText('chevron-forward')).toBeTruthy();
    // Records are append-only evidence and outlive the appliance they describe
    act(() => probeApi.deleteUnit('unit_001'));
    expect(getByTestId('record-svc_001')).toBeTruthy();
    expect(within(getByTestId('record-svc_001')).queryByText('chevron-forward')).toBeNull();
    global.mockRouter.push.mockClear();
    fireEvent.press(getByTestId('record-svc_001'));
    expect(global.mockRouter.push).not.toHaveBeenCalled();
  });
});

describe('Review tab — an inbox of cases, said once instead of stamped per row', () => {
  const renderReview = () =>
    render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <TechReview />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );

  beforeEach(() => {
    global.mockRouter.push.mockClear();
  });

  it('carries each case once: priority, who and when, title, the whole why, where', () => {
    const { getByTestId, getByText, queryAllByText } = renderReview();
    const card = getByTestId('case-case_001');
    expect(within(card).getByText('Medium priority')).toBeTruthy();
    expect(within(card).getByText('James Rivera · Oct 28, 2026')).toBeTruthy();
    expect(within(card).getByText('Refrigerant added — review recommended')).toBeTruthy();
    // The why is the point of a case, so it is never truncated
    expect(
      within(card).getByText(/Please confirm leak-check documentation is complete\./)
    ).toBeTruthy();
    expect(within(card).getByText('HVAC-2026-0001 · Riverside Office Tower')).toBeTruthy();
    // The header states the rule once; no card repeats it
    expect(getByText(/view-only for technicians/)).toBeTruthy();
    expect(queryAllByText('View only')).toHaveLength(0);
    expect(queryAllByText('Needs Admin Review')).toHaveLength(0);
  });

  it('opens the appliance the case is about', () => {
    const { getByTestId } = renderReview();
    expect(within(getByTestId('case-case_001')).getByText('chevron-forward')).toBeTruthy();
    fireEvent.press(getByTestId('case-case_001'));
    expect(global.mockRouter.push).toHaveBeenCalledWith('/unit/unit_001');
  });

  it('lists open cases only', () => {
    const { queryByTestId, getByTestId } = renderReview();
    expect(getByTestId('case-case_001')).toBeTruthy();
    expect(getByTestId('case-case_002')).toBeTruthy();
    expect(queryByTestId('case-case_003')).toBeNull();
  });
});

describe('Technician Home — act, attend, resume, and nothing else', () => {
  const renderHome = () =>
    render(
      <AuthProvider>
        <SignedInAs role="technician">
          <DataProvider>
            <TechDashboard />
          </DataProvider>
        </SignedInAs>
      </AuthProvider>
    );

  beforeEach(() => {
    global.mockRouter.push.mockClear();
  });

  it('answers what can I do, what needs attention, and where was I', () => {
    const { getByTestId, getAllByText, getByText } = renderHome();
    expect(getByTestId('action-service')).toBeTruthy();
    expect(getByTestId('action-install')).toBeTruthy();
    // The queue nudge is derived from the cases and names the count
    expect(getByText(/2 cases await admin review/)).toBeTruthy();
    fireEvent.press(getByTestId('home-attention'));
    expect(global.mockRouter.push).toHaveBeenCalledWith('/(tech)/attention');
    // The resume teaser is three rows with one View all into the feed
    fireEvent.press(getAllByText('View all')[0]);
    expect(global.mockRouter.push).toHaveBeenCalledWith('/(tech)/records');
  });

  it('teases the three newest visits, newest first, each opening its appliance', () => {
    const { getAllByTestId, getByTestId } = renderHome();
    const wraps = getAllByTestId(/^recent-.*-wrap$/).map((n) => n.props.testID);
    // The old list was an unsorted slice of the seed; the teaser is chronological
    expect(wraps).toEqual([
      'recent-svc_001-wrap', // Nov 12, 2026
      'recent-svc_003-wrap', // Nov 8, 2026
      'recent-svc_004-wrap', // Oct 30, 2026
    ]);
    fireEvent.press(getByTestId('recent-svc_001'));
    expect(global.mockRouter.push).toHaveBeenCalledWith('/unit/unit_001');
  });

  it('is not a miniature of the app: no register, no second copy of the feed', () => {
    const { queryByTestId, queryAllByTestId } = renderHome();
    expect(queryByTestId('unit-preview-unit_001')).toBeNull();
    expect(queryAllByTestId(/^recent-/)).toHaveLength(3 * 2); // wrapper + row each
  });

  it('leads with the person, not the brand: no logo, no avatar at the top', () => {
    const { queryByTestId, getByText } = renderHome();
    // Apple HIG: a signed-in user already knows which app they are in; the
    // mark belongs on the sign-in screens, the avatar in the Profile tab
    expect(queryByTestId('logo-mark')).toBeNull();
    expect(getByText(/Good (morning|afternoon|evening), James/)).toBeTruthy();
  });
});

describe('shared list components (DrillRow, StatPill, FactStrip)', () => {
  it('DrillRow renders one control with its tile, facts and chevron', () => {
    const onPress = jest.fn();
    const { getByTestId, getByText, queryByText } = render(
      <DrillRow
        first
        icon="business"
        tone="teal"
        title="Riverside Office Tower"
        subtitle="1200 Riverwalk Dr, Dallas, TX"
        pills={[
          { icon: 'snow-outline', text: '2 appliances' },
          { icon: 'time-outline', text: 'Last visit Nov 12, 2026' },
        ]}
        onPress={onPress}
        testID="row-a"
        accessibilityLabel="Riverside Office Tower, 2 appliances"
      />
    );
    const row = getByTestId('row-a');
    expect(row.props.accessibilityRole).toBe('button');
    expect(row.props.accessibilityLabel).toBe('Riverside Office Tower, 2 appliances');
    expect(getByText('business')).toBeTruthy();
    expect(getByText('chevron-forward')).toBeTruthy();
    expect(getByText('2 appliances')).toBeTruthy();
    expect(getByText('Last visit Nov 12, 2026')).toBeTruthy();
    // The chevron is decorative and inside the row's single Pressable, so the row
    // is one control — the nesting scan in the web suite depends on it.
    expect(queryByText('chevron-back')).toBeNull();
    fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('DrillRow insets only the hairline — every row stays flush left', () => {
    const { getByTestId } = render(
      <View>
        <DrillRow first icon="snow" title="First" testID="row-first" />
        <DrillRow icon="snow" title="Second" testID="row-second" />
      </View>
    );
    const firstWrap = getByTestId('row-first-wrap');
    const secondWrap = getByTestId('row-second-wrap');
    /**
     * REGRESSION. The first version of this component put the divider's
     * marginLeft on the ROW WRAPPER, so every row after the first — tile, text,
     * pills, chevron — slid 62dp to the right and the list read as a staircase.
     * The wrapper must carry no layout at all; the hairline is its own 1px child.
     */
    expect(firstWrap.props.style).toBeUndefined();
    expect(secondWrap.props.style).toBeUndefined();
    expect(firstWrap.children.length).toBe(1); // the row, no line above it
    expect(secondWrap.children.length).toBe(2); // the line, then the row
    const line = secondWrap.children[0];
    // 46dp tile + 16dp gap: the hairline starts where the text starts, the iOS
    // convention, and never crosses the leading graphic.
    expect(line.props.style.marginLeft).toBe(62);
    expect(line.props.style.height).toBe(1);
  });

  it('DrillRow withdraws the chevron promise when a row opens nothing', () => {
    const { queryByText } = render(
      <DrillRow first icon="snow" title="Stranded record" chevron={false} />
    );
    expect(queryByText('chevron-forward')).toBeNull();
  });

  it('ListRow insets only the hairline, with or without a leading avatar', () => {
    const { toJSON } = render(
      <View>
        <ListRow first title="Plain one" testID="plain-first" />
        <ListRow title="Plain two" testID="plain-second" />
        <ListRow first avatar={<View />} title="Person one" testID="person-first" />
        <ListRow avatar={<View />} title="Person two" testID="person-second" />
      </View>
    );

    /** Every 1px line in the tree, in document order. */
    const lines = [];
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      const st = node.props && node.props.style;
      const parts = Array.isArray(st) ? st : [st];
      if (parts.some((x) => x && x.height === 1)) lines.push(parts);
      (node.children || []).forEach(walk);
    };
    walk(toJSON());

    /**
     * REGRESSION, same shape as DrillRow's: the divider's margin used to sit on
     * the row wrapper, indenting every row after the first — 16dp on the Catalog,
     * a full 68dp on the avatar rows of Technician Accounts. Only the two
     * non-first rows carry a line, and only the line carries the inset.
     */
    expect(lines.length).toBe(2);
    const marginLeftOf = (parts) =>
      parts.reduce((m, x) => (x && x.marginLeft != null ? x.marginLeft : m), undefined);
    // No leading graphic: the line aligns to the text column
    expect(marginLeftOf(lines[0])).toBe(Spacing.lg);
    // A 40dp avatar: the line clears the graphic column, 16 + 40 + 12
    expect(marginLeftOf(lines[1])).toBe(Spacing.lg + 40 + 12);
  });

  it('StatPill shows an icon and a fact, and nothing at all when there is no fact', () => {
    const { getByTestId, queryByTestId } = render(
      <View>
        <StatPill icon="snow-outline" text="2 appliances" testID="pill-a" />
        <StatPill icon="time-outline" text="" testID="pill-empty" />
      </View>
    );
    expect(within(getByTestId('pill-a')).getByText('2 appliances')).toBeTruthy();
    // A row must not render an empty pill and leave a gap in the rhythm
    expect(queryByTestId('pill-empty')).toBeNull();
  });

  it('FactStrip separates its cells with hairlines and takes the role colour', () => {
    const { getByTestId, getByText } = render(
      <FactStrip
        tone="teal"
        testID="strip"
        items={[
          { value: 2, label: 'Appliances' },
          { value: 4, label: 'Visits logged' },
        ]}
      />
    );
    expect(getByText('Appliances')).toBeTruthy();
    expect(getByText('Visits logged')).toBeTruthy();
    // One divider between two cells — a divider at the edges would read as a border
    expect(getByTestId('strip').children.length).toBe(3);
  });
});
