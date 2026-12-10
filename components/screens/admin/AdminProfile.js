import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import Avatar from '../../ui/Avatar';
import MenuRow from '../../ui/MenuRow';
import Button from '../../ui/Button';

/**
 * Admin Profile — owner identity + company + account management.
 *
 * The administrator's personal workspace: who they are, their company,
 * and quick links to manage team, projects, and review. Clean grouped
 * lists, premium navy. No role switching — this IS the admin workspace.
 */
export default function AdminProfile() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { technicians, company } = useData();

  const activeTechs = technicians.filter((t) => t.status === 'active');

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} testID="admin-profile">
      {/* Identity */}
      <View style={styles.identity}>
        <Avatar name={user?.name || '?'} size={76} variant="primary" />
        <Text style={styles.name}>{user?.name || 'Administrator'}</Text>
        <Text style={styles.role}>Owner · Administrator</Text>
        <Text style={styles.email}>{user?.email || ''}</Text>
      </View>

      {/* Company — tap to edit details */}
      <Pressable
        onPress={() => router.push('/company-settings')}
        accessibilityRole="button"
        style={({ pressed }) => [styles.companyCard, pressed ? styles.pressed : null]}
        testID="company-card"
      >
        <View style={styles.companyIcon}>
          <Ionicons name="business" size={22} color={Colors.primary} />
        </View>
        <View style={styles.companyMain}>
          <Text style={styles.companyName}>{company.name}</Text>
          <Text style={styles.companyMeta}>
            {company.address} · {company.phone}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
      </Pressable>

      {/* Manage */}
      <Text style={styles.sectionTitle}>MANAGE</Text>
      <View style={styles.group}>
        <MenuRow
          icon="people"
          title="Technician accounts"
          subtitle={`${activeTechs.length} active technicians`}
          onPress={() => router.push('/team')}
          testID="link-team"
        />
        <MenuRow
          icon="library"
          title="Catalog"
          subtitle="Projects and AC models"
          onPress={() => router.push('/(admin)/projects')}
          testID="link-projects"
        />
        <MenuRow
          icon="document-text"
          title="Service history"
          subtitle="By project · EPA report"
          onPress={() => router.push('/(admin)/history')}
          testID="link-history"
        />
        <MenuRow
          icon="alert-circle"
          title="Compliance attention"
          subtitle="Open review cases"
          onPress={() => router.push('/(admin)/attention')}
          testID="link-review"
        />
      </View>

      {/* Account */}
      <Text style={styles.sectionTitle}>ACCOUNT</Text>
      <View style={styles.group}>
        <MenuRow
          icon="settings-outline"
          title="Company settings"
          subtitle="Edit company details"
          onPress={() => router.push('/company-settings')}
          testID="link-company-settings"
        />
        <MenuRow
          icon="help-circle-outline"
          title="Help and support"
          subtitle="Guides and contact"
          onPress={() => {}}
        />
      </View>

      <Button
        title="Sign out"
        variant="danger"
        onPress={signOut}
        testID="sign-out"
        style={styles.signOut}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxxxl },
  identity: { alignItems: 'center', marginBottom: Spacing.xxl, marginTop: Spacing.md },
  name: { ...Typography.heading, color: Colors.textPrimary, marginTop: Spacing.lg, fontSize: 22 },
  role: { ...Typography.captionStrong, color: Colors.primary, marginTop: Spacing.xs },
  email: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: Spacing.xs },
  companyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  pressed: { opacity: 0.92 },
  companyIcon: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyMain: { flex: 1 },
  companyName: { ...Typography.bodyStrong, color: Colors.textPrimary, fontSize: 15 },
  companyMeta: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  sectionTitle: { ...Typography.overline, color: Colors.textTertiary, marginBottom: Spacing.sm, marginTop: Spacing.xxl },
  group: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  signOut: { marginTop: Spacing.xxl },
});
