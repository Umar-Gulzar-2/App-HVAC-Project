import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';

/**
 * Admin Home — company overview hub.
 *
 * Glance, then go. A summary strip of company counts, the review queue,
 * and four management destinations. No project list and no team list —
 * those live on their own screens, so nothing is repeated here.
 *
 * The administrator oversees; technicians do the field work. There is no
 * "new record" action anywhere in the admin workspace.
 *
 * THE HEADER CARRIES THE PERSON, NOT THE BRAND
 * No logo and no avatar at the top. Apple's HIG is explicit: "Resist the
 * temptation to display your logo throughout your app… especially in
 * navigation bars, where a title is more helpful" — someone signed in already
 * knows which app they are in, and Material 3's top app bar anatomy is a
 * leading navigation button, a headline and trailing actions, with a logo at
 * most an optional decoration. The brand mark belongs where the brand is the
 * message: the sign-in screens. The avatar belongs where the account's door
 * is: the Profile tab — SAP Fiori's M3 guidance puts a profile in the app
 * bar's trailing slot only on apps whose account has no other door, and here
 * it has one in the bottom bar. So the header spends its pixels on the only
 * things that help: who is signed in, and what day it is.
 */
export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { company, projects, units, technicians, records, cases } = useData();

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const daypart = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

  const activeProjects = projects.filter((p) => p.status === 'active');
  const activeTechs = technicians.filter((t) => t.status === 'active');
  const openCases = cases.filter((c) => c.status === 'open');
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} testID="admin-dashboard">
      <Text style={styles.greeting}>Good {daypart}, {firstName}</Text>
      <Text style={styles.sub}>
        {today} · {company.name}
      </Text>

      {/* Hero: review queue — the one thing that needs the owner today */}
      <Pressable
        onPress={() => router.push('/(admin)/attention')}
        accessibilityRole="button"
        style={styles.hero}
        testID="attention-hero"
      >
        <Text style={styles.heroValue}>{openCases.length}</Text>
        <View style={styles.heroMain}>
          <Text style={styles.heroTitle}>
            {openCases.length === 1 ? 'case needs' : 'cases need'} review
          </Text>
          <Text style={styles.heroSub}>Tap to review and resolve</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={Colors.warning} />
      </Pressable>

      {/* Company counts — glanceable, no navigation duplication */}
      <View style={styles.stats} testID="stat-strip">
        <Stat value={activeProjects.length} label="Projects" testID="stat-projects" />
        <Stat value={activeTechs.length} label="Team" testID="stat-technicians" />
        <Stat value={units.length} label="Units" testID="stat-units" />
        <Stat value={records.length} label="Records" testID="stat-records" />
      </View>

      {/* Manage — the four places an owner actually goes, as a 2×2 grid */}
      <SectionHead title="Manage" />
      <View style={styles.manageGrid}>
        <ManageTile
          icon="document-text"
          label="Service history"
          sub="By project · EPA report"
          onPress={() => router.push('/(admin)/history')}
          testID="manage-history"
        />
        <ManageTile
          icon="library"
          label="Catalog"
          sub="Sites and AC models"
          onPress={() => router.push('/(admin)/projects')}
          testID="manage-projects"
        />
        <ManageTile
          icon="people"
          label="Technicians"
          sub="Accounts and access"
          onPress={() => router.push('/team')}
          testID="manage-team"
        />
        <ManageTile
          icon="alert-circle"
          label="Attention"
          sub={`${openCases.length} open cases`}
          onPress={() => router.push('/(admin)/attention')}
          testID="manage-review"
        />
      </View>
    </ScrollView>
  );
}

function Stat({ value, label, testID }) {
  return (
    <View style={styles.stat} testID={testID}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ManageTile({ icon, label, sub, onPress, testID }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.manageTile, pressed ? styles.pressed : null]}
      testID={testID}
    >
      <View style={styles.manageIcon}>
        <Ionicons name={icon} size={20} color={Colors.primary} />
      </View>
      <Text style={styles.manageLabel}>{label}</Text>
      <Text style={styles.manageSub}>{sub}</Text>
    </Pressable>
  );
}

function SectionHead({ title }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxxxl },
  greeting: { ...Typography.heading, fontSize: 24, lineHeight: 30, color: Colors.textPrimary },
  sub: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2, marginBottom: Spacing.xxl },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    backgroundColor: Colors.warningBg,
    borderRadius: 16,
    padding: Spacing.xl,
    marginBottom: Spacing.xxl,
  },
  heroValue: { ...Typography.display, fontSize: 40, lineHeight: 44, color: Colors.warning },
  heroMain: { flex: 1 },
  heroTitle: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 16 },
  heroSub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  stats: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.lg,
  },
  stat: { flex: 1, alignItems: 'center', paddingHorizontal: 2 },
  statValue: { ...Typography.stat, fontSize: 24, lineHeight: 28, color: Colors.textPrimary },
  statLabel: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  manageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  manageTile: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    minHeight: 124,
  },
  pressed: { opacity: 0.92 },
  manageIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  manageLabel: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 14 },
  manageSub: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xxl,
    marginBottom: Spacing.md,
  },
  sectionTitle: { ...Typography.overline, color: Colors.textSecondary },
});
