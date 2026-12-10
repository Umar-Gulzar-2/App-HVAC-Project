import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import { recordTypeStyle } from '../../../constants/recordTypes';
import { pluralize } from '../../../utils/format';
import { sortRecordsNewestFirst } from '../../../utils/report';
import DrillRow from '../../ui/DrillRow';

/**
 * Technician Home — three questions answered, and nothing else.
 *
 * WHAT CAN I DO?  One dominant action (log a visit) and the install hand-off.
 * WHAT NEEDS MY ATTENTION?  An open-cases nudge into Review — derived from the
 *   queue and hidden entirely when the queue is empty, because a home that
 *   advertises "nothing needs you" is noise.
 * WHERE WAS I?  The three newest visits as a resume teaser, each row opening
 *   the appliance it was logged against.
 *
 * WHY HOME IS NOT A MINIATURE OF THE APP
 * An earlier version listed the entire appliance register and an unsorted slice
 * of the log here, which made Home a second, worse copy of two tabs: nine mixed
 * rows of actions and registers, and a "Recent work" list whose taps all went to
 * the Records tab anyway. The field-service apps technicians rate highest keep
 * the home screen to what needs doing — Jobber's home is four sections, none of
 * them a database browser — and put full lists behind their own doors with
 * search and filters. So: the feed lives in Records, appliances live under the
 * job site in the log-a-visit flow, and Home only teases the newest three so a
 * technician standing in front of a machine they serviced last week is two taps
 * from its history instead of four.
 *
 * THE HEADER CARRIES THE PERSON, NOT THE BRAND
 * No logo and no avatar at the top, on either workspace. Apple's HIG: "Resist
 * the temptation to display your logo throughout your app… especially in
 * navigation bars, where a title is more helpful" — a signed-in technician
 * already knows which app they are holding. Material 3's top app bar is a
 * leading navigation button, a headline and trailing actions; a logo is at
 * most an optional decoration, and the headline here is the greeting. The
 * brand mark appears only where the brand is the message — the sign-in
 * screens — and the avatar only where the account's door is: the Profile tab.
 * SAP Fiori's M3 app-bar guidance reserves the trailing profile slot for apps
 * whose account has no other door; this one has a tab, so a second door at the
 * top would be a door too many.
 */
export default function TechDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { company, records, units, cases } = useData();

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const daypart = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const openCases = cases.filter((c) => c.status === 'open').length;

  const unitByAssignedId = new Map();
  units.forEach((u) => unitByAssignedId.set(u.unitId, u));

  // Newest first, then the three most recent — a resume point, not a register.
  const recent = sortRecordsNewestFirst(records).slice(0, 3);

  const openUnit = (record) => {
    const unit = unitByAssignedId.get(record.unitId);
    if (unit) router.push(`/unit/${unit.id}`);
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} testID="tech-dashboard">
      <Text style={styles.greeting}>Good {daypart}, {firstName}</Text>
      <Text style={styles.sub}>
        {today} · {company.name}
      </Text>

      {/* WHAT CAN I DO */}
      <Pressable
        onPress={() => router.push('/service/new')}
        accessibilityRole="button"
        style={({ pressed }) => [styles.primaryAction, pressed ? styles.pressed : null]}
        testID="action-service"
      >
        <View style={styles.primaryIcon}>
          <Ionicons name="clipboard" size={26} color={Colors.textInverse} />
        </View>
        <View style={styles.primaryMain}>
          <Text style={styles.primaryTitle}>Log a service visit</Text>
          <Text style={styles.primarySub}>Record work on a unit</Text>
        </View>
        <Ionicons name="arrow-forward" size={22} color={Colors.textInverse} />
      </Pressable>

      <Pressable
        onPress={() => router.push('/install-unit')}
        accessibilityRole="button"
        style={({ pressed }) => [styles.secondaryAction, pressed ? styles.pressed : null]}
        testID="action-install"
      >
        <View style={styles.secondaryIcon}>
          <Ionicons name="snow" size={22} color={Colors.accentDark} />
        </View>
        <View style={styles.primaryMain}>
          <Text style={styles.secondaryTitle}>Install a unit</Text>
          <Text style={styles.secondarySub}>First-time install · unit ID assigned</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.textTertiary} />
      </Pressable>

      {/* WHAT NEEDS MY ATTENTION — absent, not empty, when the queue is */}
      {openCases > 0 ? (
        <DrillRow
          first
          icon="flag"
          tone="amber"
          title={`${pluralize(openCases, 'case')} await${openCases === 1 ? 's' : ''} admin review`}
          subtitle="Open in Review · view-only for technicians"
          onPress={() => router.push('/(tech)/attention')}
          accessibilityLabel={`${openCases} open cases awaiting admin review`}
          testID="home-attention"
        />
      ) : null}

      {/* WHERE WAS I */}
      <SectionHead title="Recent work" action="View all" onAction={() => router.push('/(tech)/records')} />
      {recent.map((r, i) => {
        const kind = recordTypeStyle(r.type);
        const unit = unitByAssignedId.get(r.unitId);
        return (
          <DrillRow
            key={r.id}
            first={i === 0}
            icon={kind.icon}
            tone={kind.tone}
            title={`${r.type} — ${r.unitId}`}
            subtitle={`${r.projectName} · ${r.technician}`}
            pills={[{ icon: 'time-outline', text: r.date }]}
            onPress={unit ? () => openUnit(r) : undefined}
            chevron={Boolean(unit)}
            accessibilityLabel={`${r.type} on ${r.unitId} at ${r.projectName}, ${r.date}`}
            testID={`recent-${r.id}`}
          />
        );
      })}
    </ScrollView>
  );
}

function SectionHead({ title, action, onAction }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {/* No action, no tappable empty space: a "View all" that leads nowhere
          is worse than none. */}
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxxxl },
  greeting: { ...Typography.heading, color: Colors.textPrimary },
  sub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 4, marginBottom: Spacing.xl },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.accentDark,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    minHeight: 64,
    marginBottom: Spacing.md,
  },
  primaryIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryMain: { flex: 1 },
  primaryTitle: { ...Typography.button, color: Colors.textInverse },
  primarySub: { ...Typography.caption, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    minHeight: 64,
    marginBottom: Spacing.xxl,
  },
  secondaryIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryTitle: { ...Typography.button, color: Colors.textPrimary },
  secondarySub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  pressed: { opacity: 0.9 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: { ...Typography.overline, color: Colors.textTertiary },
  sectionAction: { ...Typography.captionStrong, color: Colors.accentDark },
});
