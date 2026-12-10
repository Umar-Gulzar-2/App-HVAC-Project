module.exports = {
  preset: 'react-native',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-gesture-handler|react-native-reanimated|react-native-safe-area-context|react-native-screens|react-native-worklets|@react-native-async-storage/async-storage)',
  ],
  moduleFileExtensions: ['js', 'jsx', 'json'],
  testMatch: ['**/__tests__/**/*.test.js'],
  // web-dom.test.js needs jsdom + react-native-web and runs under its own
  // project: npm run test:web (jest.web.config.js).
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/web-dom.test.js'],
};
