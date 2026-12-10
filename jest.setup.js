jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default = Reanimated;
  return Reanimated;
});
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(() => Promise.resolve(null)),
  setItemAsync: jest.fn(() => Promise.resolve()),
  deleteItemAsync: jest.fn(() => Promise.resolve()),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const MockIcon = ({ name }) => React.createElement(Text, null, name);
  return { Ionicons: MockIcon };
});
jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, testID }) =>
      React.createElement(View, { testID }, children),
  };
});
// The community date picker is a native module: it has no JS implementation to
// run under Jest. This mock keeps the real prop contract (value, onChange with
// {type}, display, maximumDate) and echoes the two props that carry the app's
// rules — the display mode and the future-date cap — so a test can assert them.
jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { Pressable, Text } = require('react-native');
  // A test can set global.mockPickerDate to prove the picked value really
  // reaches the form; otherwise a fixed date is used.
  const FIXED = new Date(2026, 10, 17); // 17 Nov 2026, local time
  const picked = () => global.mockPickerDate || FIXED;
  return {
    __esModule: true,
    default: ({ onChange, display, maximumDate, minimumDate, testID }) =>
      React.createElement(
        Pressable,
        {
          testID: testID || 'datetime-picker',
          accessibilityRole: 'button',
          onPress: () => onChange && onChange({ type: 'set' }, picked()),
        },
        React.createElement(Text, null, `mock-picker display:${display || 'none'}`),
        React.createElement(
          Text,
          { testID: 'mock-picker-max' },
          `max:${maximumDate ? maximumDate.toDateString() : 'none'} min:${minimumDate ? minimumDate.toDateString() : 'none'}`
        )
      ),
  };
});

// A single shared router spy, exposed on global so a test can assert where a
// screen navigated. A fresh jest.fn() per useRouter() call is unobservable —
// the test never gets a handle on the spy the component actually received.
const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn() };
global.mockRouter = mockRouter;

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  // A test sets global.mockRouteParams to drive screens that read route params
  // (the unit detail screen's id, the install screen's pre-selected site).
  useLocalSearchParams: () => global.mockRouteParams || {},
  Link: ({ children }) => children,
}));
