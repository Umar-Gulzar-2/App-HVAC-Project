/**
 * Navigation structure test — verifies the completely separate role-based
 * navigation trees from the proposal:
 * - (auth): welcome, company sign-up, sign-in
 * - (admin): Home, Projects, History, Profile (+ hidden Attention route)
 * - (tech): Home, Units, Records, Review, Profile
 * - Shared detail screens: unit, service form, team
 * Also guards the header policy (headers only on detail screens) and
 * the no-demo-language rule.
 */
const fs = require('fs');
const path = require('path');

const APP_DIR = path.join(__dirname, '..', 'app');

const REQUIRED_ROUTES = [
  '_layout.js',
  'index.js',
  '+not-found.js',
  '(auth)/_layout.js',
  '(auth)/welcome.js',
  '(auth)/login.js',
  '(auth)/signup.js',
  '(admin)/_layout.js',
  '(admin)/index.js',
  '(admin)/projects.js',
  '(admin)/history.js',
  '(admin)/attention.js',
  '(admin)/profile.js',
  '(tech)/_layout.js',
  '(tech)/index.js',
  '(tech)/records.js',
  '(tech)/attention.js',
  '(tech)/profile.js',
  'team.js',
  'unit/[id].js',
  'service/new.js',
  'install-unit.js',
  'company-settings.js',
];

describe('navigation structure', () => {
  REQUIRED_ROUTES.forEach((route) => {
    it(`route exists: ${route}`, () => {
      expect(fs.existsSync(path.join(APP_DIR, route))).toBe(true);
    });
  });

  it('old single-tabs group is gone (roles are completely separate)', () => {
    expect(fs.existsSync(path.join(APP_DIR, '(tabs)'))).toBe(false);
  });

  it('admin tabs declare Home, Catalog, History, Profile only', () => {
    const content = fs.readFileSync(path.join(APP_DIR, '(admin)/_layout.js'), 'utf8');
    ['index', 'projects', 'history', 'profile'].forEach((name) => {
      expect(content).toContain(`name="${name}"`);
    });
    // Projects and AC models share the one Catalog tab, so the bar stays at four.
    expect(content.match(/options=\{tabOptions\(/g).length).toBe(4);
    expect(content).not.toContain('name="models"');
    // The deleted Units and Records screens must not come back as tabs.
    expect(content).not.toContain('name="units"');
    expect(content).not.toContain('name="records"');
  });

  it('admin attention route exists but is hidden from the tab bar', () => {
    const content = fs.readFileSync(path.join(APP_DIR, '(admin)/_layout.js'), 'utf8');
    expect(content).toContain('name="attention"');
    expect(content).toContain('href: null');
  });

  it('admin screens deleted: no Units or Records screen files remain', () => {
    const dir = path.join(__dirname, '..', 'components', 'screens', 'admin');
    expect(fs.existsSync(path.join(dir, 'AdminUnits.js'))).toBe(false);
    expect(fs.existsSync(path.join(dir, 'AdminRecords.js'))).toBe(false);
    expect(fs.existsSync(path.join(dir, 'AdminHistory.js'))).toBe(true);
  });

  it('no admin screen offers a new-service-record action', () => {
    const dir = path.join(__dirname, '..', 'components', 'screens', 'admin');
    fs.readdirSync(dir)
      .filter((f) => f.endsWith('.js'))
      .forEach((file) => {
        const text = fs.readFileSync(path.join(dir, file), 'utf8');
        expect(text).not.toContain('/service/new');
        expect(text).not.toContain('New record');
        expect(text).not.toContain('Add service record');
      });
  });

  it('technician tabs declare Home, Records, Review, Profile — no Units tab', () => {
    const content = fs.readFileSync(path.join(APP_DIR, '(tech)/_layout.js'), 'utf8');
    ['index', 'records', 'attention', 'profile'].forEach((name) => {
      expect(content).toContain(`name="${name}"`);
    });
    // Equipment lives under the job site and on Home, not behind a fourth door
    expect(content).not.toContain('name="units"');
    expect(content).not.toContain('name="projects"');
    // …and the queue badge is derived from the cases, never hard-coded
    expect(content).not.toContain('tabBarBadge: 2');
  });

  it('both tab layouts hide native headers (in-content headers instead)', () => {
    ['(admin)/_layout.js', '(tech)/_layout.js'].forEach((file) => {
      const content = fs.readFileSync(path.join(APP_DIR, file), 'utf8');
      expect(content).toContain('headerShown: false');
    });
  });

  it('root layout registers auth, admin, tech, and detail stacks', () => {
    const content = fs.readFileSync(path.join(APP_DIR, '_layout.js'), 'utf8');
    expect(content).toContain('name="(auth)"');
    expect(content).toContain('name="(admin)"');
    expect(content).toContain('name="(tech)"');
    expect(content).toContain('name="unit/[id]"');
    expect(content).toContain('name="service/new"');
    expect(content).toContain('name="team"');
  });

  it('entry route sends each role to its own workspace', () => {
    const content = fs.readFileSync(path.join(APP_DIR, 'index.js'), 'utf8');
    expect(content).toContain('/(auth)/welcome');
    expect(content).toContain('/(admin)');
    expect(content).toContain('/(tech)');
  });

  it('sign-up creates the company and enters the admin workspace', () => {
    const content = fs.readFileSync(path.join(APP_DIR, '(auth)/signup.js'), 'utf8');
    expect(content).toContain("signInAs('admin')");
    expect(content).toContain('/(admin)');
  });

  it('sign-in routes by role to separate workspaces', () => {
    const content = fs.readFileSync(path.join(APP_DIR, '(auth)/login.js'), 'utf8');
    expect(content).toContain("role === 'admin' ? '/(admin)' : '/(tech)'");
  });

  it('no screen mentions demo or preview mode', () => {
    const walk = (dir) => {
      const out = [];
      fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) out.push(...walk(p));
        else if (e.name.endsWith('.js')) out.push(p);
      });
      return out;
    };
    walk(APP_DIR).forEach((file) => {
      const text = fs.readFileSync(file, 'utf8').toLowerCase();
      expect(text).not.toContain('demo');
      expect(text).not.toContain('preview mode');
      expect(text).not.toContain('sample data');
    });
  });
});
