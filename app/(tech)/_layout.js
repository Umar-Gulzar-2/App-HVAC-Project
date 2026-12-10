import React from 'react';
import { Tabs } from 'expo-router';
import { useData } from '../../context/DataContext';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Layout, Typography } from '../../constants/theme';

/**
 * Technician workspace navigation — bottom tab bar (Material 3 pattern:
 * icon + label, active pill). Teal accent for the field/worker identity.
 * No native header; screens use in-content headers. Completely separate
 * from the administrator workspace.
 *
 * Tabs: Home · Records · Review · Profile
 *
 * There is no Units tab. Equipment lives where the work happens — under the job
 * site in the log-a-visit flow, the way Housecall Pro stores equipment on the
 * service address — plus the newest three as a resume teaser on Home and a row
 * per visit in the feed. A
 * flat company-wide appliance list was a fourth door to rooms the other three
 * already open, and top field-service apps keep navigation depth minimal by
 * not adding doors. The Review tab's badge is derived from the open case count
 * rather than hard-coded, so it can never lie about the queue.
 */
const TABS = {
  home: { icon: 'home', label: 'Home' },
  records: { icon: 'document-text', label: 'Records' },
  attention: { icon: 'flag', label: 'Review' },
  profile: { icon: 'person', label: 'Profile' },
};

const ACTIVE = Colors.accentDark;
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

export default function TechTabsLayout() {
  const { cases } = useData();
  const openCases = cases.filter((c) => c.status === 'open').length;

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
      <Tabs.Screen name="records" options={tabOptions('records')} />
      <Tabs.Screen
        name="attention"
        options={tabOptions('attention', { tabBarBadge: openCases || undefined })}
      />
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
  pillActive: { backgroundColor: Colors.accentLight },
});
