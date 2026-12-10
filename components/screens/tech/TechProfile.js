import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Typography } from '../../../constants/theme';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../context/DataContext';
import Avatar from '../../ui/Avatar';
import Badge from '../../ui/Badge';
import Button from '../../ui/Button';
import SectionHeader from '../../ui/SectionHeader';
import Sheet from '../../ui/Sheet';
import { ListGroup } from '../../ui/ListRow';
import ContactForm from '../../forms/ContactForm';
import { findTechnicianRecord } from '../../../utils/technicians';
import CertificationForm from '../../forms/CertificationForm';

/**
 * Technician Profile — my account, my credential, how to reach me.
 *
 * IDENTITY FIRST, AND NOTHING THAT DUPLICATES THE TAB BAR
 * The screen opens on a compact identity block — avatar, name, role, company —
 * because everything below it is a detail of that person. There is no
 * "Account / Profile" header above it: the bottom bar already says Profile, and
 * the identity block is the header.
 *
 * The previous version had a "MY WORK" section linking to AC units and Service
 * records. Both are tabs in this workspace, so those links were a second door to
 * a room already on the bar — the same redundancy as an avatar next to a Profile
 * tab. They are gone. Nothing on this screen navigates somewhere the tab bar
 * already goes.
 *
 * NO ROLE SWITCHER
 * A technician could previously flip this account to Administrator from a pill on
 * this screen. That contradicts the separation the two workspaces are built on,
 * and role is not a preference a user should be able to change — it is enforced
 * server-side in Chunk 2 by Firestore rules, so a client toggle would be a lie
 * the moment real auth exists. To view the administrator workspace you sign out
 * and sign in as an administrator.
 *
 * EPA SECTION 608 CERTIFICATION
 * The credential an inspector or a customer asks a technician for, so it sits
 * directly under the identity block rather than buried at the bottom. Four
 * things are true about it and the screen reflects all four:
 *   • EPA defines exactly four types — Type I, Type II, Type III, Universal
 *     (40 CFR Part 82 Subpart F) — so they are fixed choices, not free text.
 *   • The credential DOES NOT EXPIRE. No renewal, no continuing education, no
 *     retest. There is no expiry field here because collecting one would invent
 *     a deadline the regulation does not contain; instead a plain row says
 *     renewal is not required, so nobody wonders where the date went.
 *   • Cards are issued by an EPA-approved certifying organization, not by EPA,
 *     so the number's format varies and is never validated.
 *   • Technicians keep proof at their place of business, so the details are
 *     worth having on the phone, not just on a card in a truck.
 *
 * WHO MAY EDIT WHAT
 * The administrator owns the technician account — name, role and access are
 * changed in Technician Accounts. A technician owns two things: how to reach
 * them (email and phone) and their own certification. Each section edits only
 * what its owner controls, so there is one place to change any given field.
 *
 * If the administrator deletes this technician's account while they are signed
 * in, there is no record left to write to, so the sections render read-only from
 * the session instead of pretending a save worked.
 */

export default function TechProfile() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { company, technicians, updateTechnician } = useData();

  const [sheet, setSheet] = useState(null); // 'contact' | 'cert' | null

  /**
   * The signed-in session and the administrator's roster are two records for the
   * same person, so the profile resolves one from the other by email and falls
   * back to name. Edits write to the roster record, which is the one the store
   * manages and the one the administrator sees.
   */
  const myRecord = useMemo(
    () => findTechnicianRecord(technicians, user),
    [technicians, user]
  );

  const canEdit = Boolean(myRecord);

  const displayName = myRecord?.name || user?.name || '';
  const roleLabel = user?.roleLabel || 'HVAC Technician';
  const email = myRecord?.email || user?.email || '';
  const phone = myRecord?.phone || user?.phone || '';

  const certType = myRecord?.epaCertType || '';
  const certNumber = myRecord?.epaCertNumber || '';
  const certOrg = myRecord?.epaCertOrg || '';
  const hasCert = Boolean(certType || certNumber || certOrg);

  const handleSignOut = () => {
    signOut();
    router.replace('/(auth)/welcome');
  };

  const saveContact = (data) => {
    if (myRecord) updateTechnician({ id: myRecord.id, ...data });
    setSheet(null);
  };

  const saveCert = (data) => {
    if (myRecord) updateTechnician({ id: myRecord.id, ...data });
    setSheet(null);
  };

  return (
    <View style={styles.flex} testID="tech-profile">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ---------- Identity ---------- */}
        <View style={styles.identity} testID="profile-identity">
          <Avatar name={displayName || '?'} size={72} variant="accent" />
          <View style={styles.identityMain}>
            <Text style={styles.identityName} numberOfLines={2}>
              {displayName}
            </Text>
            <View style={styles.identityBadge}>
              <Badge label={roleLabel} tone="accent" />
            </View>
            <Text style={styles.identityCompany} numberOfLines={1}>
              {company.name}
            </Text>
          </View>
        </View>

        {/* ---------- EPA 608 certification ---------- */}
        <SectionHeader
          title="EPA 608 CERTIFICATION"
          actionLabel={canEdit ? (hasCert ? 'Edit' : 'Add') : null}
          onAction={canEdit ? () => setSheet('cert') : undefined}
          testID="cert-header"
          actionTestID="edit-cert"
        />
        <ListGroup testID="cert-group">
          {hasCert ? (
            <>
              <DetailRow label="Type" value={certType} testID="field-cert-type" />
              <DetailRow label="Certification number" value={certNumber} testID="field-cert-number" />
              <DetailRow label="Issued by" value={certOrg} testID="field-cert-org" />
              <DetailRow
                label="Renewal"
                value="Not required — Section 608 credentials do not expire"
                plain
                last
                testID="field-cert-renewal"
              />
            </>
          ) : (
            <DetailRow
              label="Status"
              value="No certification on file"
              muted
              last
              testID="field-cert-empty"
            />
          )}
        </ListGroup>

        {/* ---------- Contact ---------- */}
        <SectionHeader
          title="CONTACT"
          actionLabel={canEdit ? 'Edit' : null}
          onAction={canEdit ? () => setSheet('contact') : undefined}
          testID="contact-header"
          actionTestID="edit-contact"
        />
        <ListGroup testID="contact-group">
          <DetailRow label="Email" value={email} testID="field-email" />
          <DetailRow label="Phone" value={phone} last testID="field-phone" />
        </ListGroup>

        {/* ---------- Company — read-only reference for the field ---------- */}
        <SectionHeader title="COMPANY" testID="company-header" />
        <ListGroup testID="company-group">
          <DetailRow label="Address" value={company.address} testID="field-company-address" />
          <DetailRow label="Office phone" value={company.phone} testID="field-company-phone" />
          <DetailRow label="Office email" value={company.email} last testID="field-company-email" />
        </ListGroup>

        {/* Sign out is recoverable, so it takes one tap and no confirmation */}
        <View style={styles.signOutWrap}>
          <Button title="Sign out" variant="secondary" onPress={handleSignOut} testID="sign-out" />
        </View>

        <Text style={styles.version}>HVAC Comply · Version 0.1.0</Text>
      </ScrollView>

      <Sheet
        visible={sheet === 'contact'}
        title="Contact details"
        onClose={() => setSheet(null)}
        testID="contact-sheet"
      >
        <ContactForm
          initial={{ email, phone }}
          onSubmit={saveContact}
          onCancel={() => setSheet(null)}
        />
      </Sheet>

      <Sheet
        visible={sheet === 'cert'}
        title="EPA 608 certification"
        onClose={() => setSheet(null)}
        testID="cert-sheet"
      >
        <CertificationForm
          initial={{ epaCertType: certType, epaCertNumber: certNumber, epaCertOrg: certOrg }}
          onSubmit={saveCert}
          onCancel={() => setSheet(null)}
        />
      </Sheet>
    </View>
  );
}

/**
 * A label and its value on one row, value right-aligned. Right alignment lets a
 * column of values be scanned down the screen — the same rule the ledger rows in
 * the rest of the app follow.
 *
 * plain  the value is a sentence rather than a data point, so it is not bolded
 * muted  nothing is on file, so it steps back instead of reading as data
 */
function DetailRow({ label, value, last = false, muted = false, plain = false, testID }) {
  return (
    <View style={[styles.detailRow, last ? null : styles.detailDivider]} testID={testID}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          plain ? styles.detailValuePlain : null,
          muted ? styles.detailValueMuted : null,
        ]}
        numberOfLines={2}
      >
        {value || '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingTop: Spacing.xxl, paddingBottom: Spacing.xxxxl },

  // Identity block — the anchor of the page. No card around it: a box here would
  // be decoration, and the avatar plus type already separate it from the rest.
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  identityMain: { flex: 1 },
  identityName: {
    ...Typography.heading,
    fontSize: 24,
    lineHeight: 30,
    color: Colors.textPrimary,
  },
  identityBadge: { marginTop: Spacing.sm, flexDirection: 'row' },
  identityCompany: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.sm,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.lg,
    minHeight: 52,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  detailDivider: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  detailLabel: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    flexShrink: 0,
    paddingTop: 1,
  },
  detailValue: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
  },
  detailValuePlain: { fontWeight: '400' },
  detailValueMuted: { color: Colors.textTertiary, fontWeight: '400', fontStyle: 'italic' },

  signOutWrap: { marginTop: Spacing.xxl },
  version: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});
