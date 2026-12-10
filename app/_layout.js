import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/AuthContext';
import { AppProvider } from '../context/AppContext';
import { DataProvider } from '../context/DataContext';
import { Colors } from '../constants/theme';

/**
 * Root layout — providers + top-level stack.
 *
 * Header policy (top-world practice):
 * - Auth screens and tab screens: NO native header. They use in-content
 *   headers (overline greeting + title + one supporting line) so content owns
 *   the top of the screen. Those headers carry no profile avatar — Profile is
 *   already the last tab in both bottom bars, and a second door to the same
 *   screen is clutter, not convenience.
 * - Detail screens (unit, new service, team): native header with back button,
 *   because they sit one level deep in a hierarchy. Those screens therefore
 *   add no in-content header of their own — the title is already stated once.
 *
 * Navigation trees are completely separate by role:
 * - (auth)  → welcome, sign-up (company setup), sign-in
 * - (admin) → administrator workspace
 * - (tech)  → technician workspace
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <DataProvider>
        <AuthProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: Colors.surface },
              headerTintColor: Colors.primary,
              headerTitleStyle: { fontWeight: '700', fontSize: 17 },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: Colors.background },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(admin)" options={{ headerShown: false }} />
            <Stack.Screen name="(tech)" options={{ headerShown: false }} />
            <Stack.Screen
              name="unit/[id]"
              options={{ title: 'Unit Details', headerBackTitle: 'Back' }}
            />
            <Stack.Screen
              name="service/new"
              options={{ title: 'Log a Service Visit', headerBackTitle: 'Back' }}
            />
            <Stack.Screen
              name="team"
              options={{ title: 'Technician Accounts', headerBackTitle: 'Back' }}
            />
            <Stack.Screen name="company-settings" options={{ headerShown: false }} />
            <Stack.Screen
              name="install-unit"
              options={{ title: 'Install a Unit', headerBackTitle: 'Back' }}
            />
            <Stack.Screen name="+not-found" options={{ title: 'Not Found' }} />
          </Stack>
        </AuthProvider>
        </DataProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
