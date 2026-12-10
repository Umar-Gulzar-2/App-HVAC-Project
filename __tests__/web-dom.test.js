/**
 * Web DOM checks — run with `npm run test:web` (see jest.web.config.js).
 *
 * Two jobs the native test renderer cannot do:
 *   1. Render every screen through react-native-web in real HTML and fail on
 *      nested interactive elements. A <button> inside a <button> is invalid
 *      HTML, React logs a nesting error for it, and it breaks click routing.
 *   2. Exercise the `.web.js` platform files, which the react-native preset
 *      never resolves.
 *
 * Two things this file has to do that look odd but are load-bearing:
 *   • Taps dispatch the FULL pointer sequence. react-native-web drives onPress
 *     through its responder system, which never sees a bare 'click' — an earlier
 *     version of this scan dispatched only 'click', so no sheet ever opened and
 *     every screen "passed" without being tested.
 *   • Every screen renders inside jest.isolateModules with its providers
 *     required from the same registry, so the Context object is shared, and
 *     React cannot de-duplicate its nesting warnings across renders.
 */

/**
 * The overlay each screen can open, so the scan tests the deepest DOM state, plus
 * the route params a screen needs to resolve (the unit detail screen reads its id
 * from the route — without it, it renders the "appliance not found" state and the
 * interesting DOM is never built).
 *
 * EVERY ROW MUST HAVE FIVE ENTRIES, including a trailing `undefined` for screens
 * that need no params. jest-each infers an async test when the callback declares
 * more parameters than the row supplies, treating the missing one as a `done()`
 * callback — a 4-element row therefore hangs until the 5s timeout instead of
 * running. Padding is not cosmetic here.
 */
const SCREENS = [
  ['InstallUnit + model dropdown', '../components/screens/tech/InstallUnit', 'technician', ['install-model'], undefined],
  ['InstallUnit + project dropdown', '../components/screens/tech/InstallUnit', 'technician', ['install-project'], undefined],
  ['InstallUnit + date field', '../components/screens/tech/InstallUnit', 'technician', ['install-date'], undefined],
  ['TechProfile + certification', '../components/screens/tech/TechProfile', 'technician', ['edit-cert'], undefined],
  ['TechProfile + contact', '../components/screens/tech/TechProfile', 'technician', ['edit-contact'], undefined],
  ['Catalog + form sheet', '../components/screens/admin/AdminProjects', 'admin', ['fab-add'], undefined],
  ['Catalog + row menu', '../components/screens/admin/AdminProjects', 'admin', ['manage-proj_001'], undefined],
  ['Technician Accounts + row menu', '../components/screens/admin/AdminTeam', 'admin', ['manage-tech_001'], undefined],
  ['CompanySettings', '../components/screens/admin/CompanySettings', 'admin', [], undefined],
  ['AdminHistory', '../components/screens/admin/AdminHistory', 'admin', [], undefined],
  ['AdminReview', '../components/screens/admin/AdminReview', 'admin', [], undefined],
  ['AdminDashboard', '../components/screens/admin/AdminDashboard', 'admin', [], undefined],
  ['AdminProfile', '../components/screens/admin/AdminProfile', 'admin', [], undefined],
  ['TechDashboard', '../components/screens/tech/TechDashboard', 'technician', [], undefined],
  ['TechRecords', '../components/screens/tech/TechRecords', 'technician', [], undefined],
  ['TechRecords + opened visit', '../components/screens/tech/TechRecords', 'technician', ['record-svc_001'], undefined],
  ['TechReview', '../components/screens/tech/TechReview', 'technician', [], undefined],
  ['LogService — job sites', '../components/screens/tech/LogService', 'technician', [], undefined],
  ['LogService — appliances at a site', '../components/screens/tech/LogService', 'technician', ['log-project-proj_001'], undefined],
  ['UnitDetails', '../components/screens/tech/UnitDetails', 'technician', [], { id: 'unit_001' }],
  ['UnitDetails + log sheet', '../components/screens/tech/UnitDetails', 'technician', ['unit-log-service'], { id: 'unit_001' }],
  ['UnitDetails + log sheet + date', '../components/screens/tech/UnitDetails', 'technician', ['unit-log-service', 'form-date'], { id: 'unit_001' }],
  ['UnitDetails — not found', '../components/screens/tech/UnitDetails', 'technician', [], { id: 'unit_missing' }],
];

describe('web DOM validity', () => {
  beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
  });

  it.each(SCREENS)('%s has no nested interactive elements', (name, modPath, role, taps, params) => {
    jest.isolateModules(() => {
      const React = require('react');
      const { act } = require('react');
      const { createRoot } = require('react-dom/client');
      const { AuthProvider, useAuth } = require('../context/AuthContext');
      const { DataProvider } = require('../context/DataContext');
      const Screen = require(modPath).default;

      function SignInAs({ as }) {
        const { signInAs } = useAuth();
        React.useEffect(() => {
          signInAs(as);
        }, [signInAs, as]);
        return null;
      }

      const click = (el) =>
        act(() => {
          [
            ['pointerdown', window.PointerEvent || window.MouseEvent],
            ['mousedown', window.MouseEvent],
            ['pointerup', window.PointerEvent || window.MouseEvent],
            ['mouseup', window.MouseEvent],
            ['click', window.MouseEvent],
          ].forEach(([type, Ctor]) => {
            el.dispatchEvent(new Ctor(type, { bubbles: true, cancelable: true, button: 0 }));
          });
        });

      // Route params are read through the expo-router mock in jest.setup.js
      global.mockRouteParams = params;

      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      act(() => {
        root.render(
          React.createElement(
            AuthProvider,
            null,
            React.createElement(SignInAs, { as: role }),
            React.createElement(DataProvider, null, React.createElement(Screen))
          )
        );
      });

      taps.forEach((id) => {
        const el = document.body.querySelector(`[data-testid="${id}"]`);
        if (el) click(el);
      });

      const nested = document.body.querySelectorAll('button button').length;
      global.mockRouteParams = undefined;
      act(() => root.unmount());
      container.remove();
      expect({ name, nested }).toEqual({ name, nested: 0 });
    });
  });
});

describe('DateField.web.js — the browser fallback Metro serves', () => {
  beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
  });

  const mount = (props) => {
    const React = require('react');
    const { act } = require('react');
    const { createRoot } = require('react-dom/client');
    // Required by its explicit .web path: jest resolves DateField.js otherwise,
    // so without this the fallback would never be exercised at all.
    const DateField = require('../components/ui/DateField.web').default;
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => {
      root.render(React.createElement(DateField, props));
    });
    return {
      input: container.querySelector(`[data-testid="${props.testID}"]`),
      unmount: () => {
        act(() => root.unmount());
        container.remove();
      },
    };
  };

  it('renders a real date input carrying the value and the future-date cap', () => {
    jest.isolateModules(() => {
      const { input, unmount } = mount({
        label: 'Install date',
        value: new Date(2026, 10, 17),
        maximumDate: new Date(2026, 10, 17),
        onChange: () => {},
        testID: 'web-date',
      });
      expect(input.tagName).toBe('INPUT');
      expect(input.getAttribute('type')).toBe('date');
      // 17 Nov 2026 local must serialise as 2026-11-17 — toISOString() would
      // shift the day for anyone not on GMT.
      expect(input.value).toBe('2026-11-17');
      expect(input.getAttribute('max')).toBe('2026-11-17');
      unmount();
    });
  });

  it('hands back a local Date that formats to what the native path stores', () => {
    jest.isolateModules(() => {
      const { formatDate } = require('../utils/format');
      let picked = null;
      const { input, unmount } = mount({
        label: 'Install date',
        value: new Date(2026, 0, 1),
        onChange: (d) => {
          picked = d;
        },
        testID: 'web-date',
      });
      // React ignores a directly-assigned .value because its internal value
      // tracker sees no change; the native setter defeats that.
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      const { act } = require('react');
      act(() => {
        setter.call(input, '2024-03-03');
        input.dispatchEvent(new window.Event('input', { bubbles: true }));
      });
      expect(picked).toBeInstanceOf(Date);
      expect(picked.getFullYear()).toBe(2024);
      expect(picked.getMonth()).toBe(2);
      expect(picked.getDate()).toBe(3);
      expect(formatDate(picked)).toBe('Mar 3, 2024');
      unmount();
    });
  });

  it('renders nothing when the field is empty rather than an invalid date', () => {
    jest.isolateModules(() => {
      const { input, unmount } = mount({
        label: 'Install date',
        value: null,
        onChange: () => {},
        testID: 'web-date',
      });
      expect(input.value).toBe('');
      expect(input.getAttribute('max')).toBeNull();
      unmount();
    });
  });
});
