import React from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Layout, Typography } from '../../constants/theme';

/**
 * Administrator workspace navigation — bottom tab bar (Material 3 pattern:
 * icon + label, active pill). Navy accent for the office/manager identity.
 * No native header; screens use in-content headers. Completely separate
 * from the technician workspace.
 *
 * Tabs: Home · Catalog · History · Profile
 *
 * Projects and AC models share the one Catalog tab as two always-open
 * sections. They were split into two tabs for a revision and the owner sent
 * them back: a bottom bar is for the handful of places you go constantly, and
 * a reference catalog you edit occasionally does not need two of its five
 * slots. Both lists stay visible in one scroll, so nothing is buried and
 * nothing hides behind a chevron either.
 *
 * (Review queue and Technician Accounts are reached from Home and Profile.
 * Unit and service-history oversight live together in History — sites first,
 * then each site's appliances and logs.)
 */
const TABS = {
  home: { icon: 'home', label: 'Home' },
  projects: { icon: 'library', label: 'Catalog' },
  history: { icon: 'document-text', label: 'History' },
  profile: { icon: 'person', label: 'Profile' },
};

const ACTIVE = Colors.primary;
const INACTIVE = Colors.tabInactive;

function TabIcon({ tabKey, focused }) {
  return (
    <View style={[styles.pill, focused ? styles.pillActive : null]}>
      <Ionicons
        name={focused ? TABS[tabKey].icon : `${TABS[tabKey].icon}-outline`}
        size={22}
        color={focused ? ACTIVE : INACTIVE}
      />
    </View>
  );
}

function tabOptions(tabKey, extra = {}) {
  return {
    title: TABS[tabKey].label,
    tabBarLabel: TABS[tabKey].label,
    tabBarIcon: ({ focused }) => <TabIcon tabKey={tabKey} focused={focused} />,
    ...extra,
  };
}

export default function AdminTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.tabBarBg,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: Layout.tabBarHeight,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
        tabBarLabelStyle: { ...Typography.caption, fontSize: 11, fontWeight: '600', marginTop: 3 },
        tabBarBadgeStyle: { backgroundColor: Colors.warning, color: Colors.textInverse },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Tabs.Screen name="index" options={tabOptions('home')} />
      <Tabs.Screen name="projects" options={tabOptions('projects')} />
      <Tabs.Screen name="history" options={tabOptions('history')} />
      <Tabs.Screen name="attention" options={{ href: null }} />
      <Tabs.Screen name="profile" options={tabOptions('profile')} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 22,
    paddingVertical: 6,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 56,
  },
  pillActive: { backgroundColor: Colors.primarySoft },
});
