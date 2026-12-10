import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../../constants/theme';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import { useData } from '../../../context/DataContext';

/**
 * Company Settings — admin edits or fills in all company details.
 *
 * Grouped form fields: Company / Contact / Address / EPA info.
 * Save persists to the data store (Chunk 2 swaps in Firestore).
 */
export default function CompanySettings() {
  const router = useRouter();
  const { company, updateCompany } = useData();

  const [name, setName] = useState(company.name || '');
  const [ein, setEin] = useState(company.ein || '');
  const [contactName, setContactName] = useState(company.contactName || '');
  const [email, setEmail] = useState(company.email || '');
  const [phone, setPhone] = useState(company.phone || '');
  const [address, setAddress] = useState(company.address || '');
  const [website, setWebsite] = useState(company.website || '');
  const [technicianCount, setTechnicianCount] = useState(company.technicianCount || '');
  const [epaCertifications, setEpaCertifications] = useState(company.epaCertifications || '');
  const [saved, setSaved] = useState(false);

  const hasChanges =
    name.trim() !== (company.name || '') ||
    ein !== (company.ein || '') ||
    contactName !== (company.contactName || '') ||
    email !== (company.email || '') ||
    phone !== (company.phone || '') ||
    address !== (company.address || '') ||
    website !== (company.website || '') ||
    String(technicianCount) !== String(company.technicianCount || '') ||
    epaCertifications !== (company.epaCertifications || '');

  function handleSave() {
    if (!name.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Company name is required.');
      } else {
        Alert.alert('Company name required', 'Please enter your company name.');
      }
      return;
    }
    updateCompany({
      name: name.trim(),
      ein: ein.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      website: website.trim(),
      technicianCount: technicianCount ? Number(technicianCount) : undefined,
      epaCertifications: epaCertifications.trim(),
    });
    setSaved(true);
    setTimeout(() => router.back(), 600);
  }

  return (
    <View style={styles.flex} testID="company-settings">
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          style={styles.backBtn}
          testID="company-back"
        >
          <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Company settings</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Group label="Company">
          <Input
            label="Company name"
            placeholder="Summit Commercial HVAC"
            value={name}
            onChangeText={setName}
            testID="company-name"
            autoFocus
          />
          <Input
            label="EIN / Tax ID"
            placeholder="12-3456789"
            value={ein}
            onChangeText={setEin}
            testID="company-ein"
          />
          <Input
            label="Number of technicians"
            placeholder="5"
            value={String(technicianCount)}
            onChangeText={setTechnicianCount}
            keyboardType="number-pad"
            testID="company-tech-count"
          />
        </Group>

        <Group label="Contact">
          <Input
            label="Owner / primary contact"
            placeholder="Michael Torres"
            value={contactName}
            onChangeText={setContactName}
            testID="company-contact"
          />
          <Input
            label="Email"
            placeholder="office@summithvac.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            testID="company-email"
          />
          <Input
            label="Phone"
            placeholder="(214) 555-0134"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            testID="company-phone"
          />
          <Input
            label="Website"
            placeholder="summithvac.com"
            value={website}
            onChangeText={setWebsite}
            autoCapitalize="none"
            testID="company-website"
          />
        </Group>

        <Group label="Address">
          <Input
            label="Business address"
            placeholder="4820 Industrial Blvd, Dallas, TX 75247"
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={2}
            testID="company-address"
          />
        </Group>

        <Group label="EPA Section 608">
          <Input
            label="Company EPA certifications"
            placeholder="Universal — Type I, II, III"
            value={epaCertifications}
            onChangeText={setEpaCertifications}
            multiline
            numberOfLines={2}
            testID="company-certifications"
          />
        </Group>

        <View style={styles.footerGap} />
      </ScrollView>

      <View style={styles.saveBar}>
        {saved && (
          <Text style={styles.savedText} testID="company-saved">
            Saved
          </Text>
        )}
        <Button
          title="Save changes"
          onPress={handleSave}
          disabled={!hasChanges && !saved}
          testID="company-save"
          style={styles.saveBtn}
        />
      </View>
    </View>
  );
}

function Group({ label, children }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.background,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.bodyStrong, fontSize: 17, color: Colors.textPrimary },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.sm },
  group: { marginBottom: Spacing.xl },
  groupLabel: {
    ...Typography.overline,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  footerGap: { height: Spacing.xxl },
  saveBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  savedText: { ...Typography.captionStrong, color: Colors.success },
  saveBtn: { flex: 1 },
});
