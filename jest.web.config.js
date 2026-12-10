/**
 * A second Jest project that renders the app through react-native-web in a real
 * DOM (jsdom) instead of the react-native test renderer.
 *
 * WHY IT EXISTS
 * The default `react-native` preset renders to a test tree, not to HTML, so it
 * cannot see invalid DOM nesting. That hid a real defect: a sheet backdrop
 * marked accessibilityRole="button" becomes a <button> wrapping every control
 * inside it. This config catches that class of bug, and it is the only place the
 * `.web.js` platform files are exercised at all — the native preset resolves
 * `DateField.js`, never `DateField.web.js`.
 *
 * Run with: npm run test:web
 */
module.exports = {
  rootDir: __dirname,
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^react-native$': 'react-native-web',
    '\\.(png|jpg|jpeg|gif|webp)$': '<rootDir>/__mocks__/fileMock.js',
  },
  transform: {
    '^.+\\.jsx?$': ['babel-jest', { presets: ['babel-preset-expo'] }],
  },
  testMatch: ['<rootDir>/__tests__/web-dom.test.js'],
};
