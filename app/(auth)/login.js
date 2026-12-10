import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';
import LogoMark from '../../components/layout/LogoMark';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';

/**
 * Sign in (Proposal Screen 1).
 * Each user signs in and sees the screens allowed for their role:
 * administrators enter the admin workspace, technicians enter the
 * technician workspace. Roles come from saved account data (Chunk 2);
 * for now the segmented control below stands in for that lookup.
 * Clean, card-free layout: logo, headline, role selector, form.
 * Accepts any input for now; real validation arrives in Chunk 2.
 */
export default function Login() {
  const router = useRouter();
  const { signInAs } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      signInAs(role);
      router.replace(role === 'admin' ? '/(admin)' : '/(tech)');
    }, 500);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>
          <View style={styles.logoWrap}>
            <LogoMark size="md" />
          </View>

          <Text style={styles.headline}>Welcome back</Text>
          <Text style={styles.sub}>Sign in to continue to your company workspace.</Text>

          {/* Role selector — clean segmented control */}
          <View style={styles.segment} testID="role-picker">
            <Pressable
              testID="role-admin"
              onPress={() => setRole('admin')}
              accessibilityRole="button"
              accessibilityState={{ selected: role === 'admin' }}
              style={[styles.segmentOption, role === 'admin' ? styles.segmentActive : null]}
            >
              <Text
                style={[styles.segmentText, role === 'admin' ? styles.segmentTextActive : null]}
              >
                Administrator
              </Text>
            </Pressable>
            <Pressable
              testID="role-technician"
              onPress={() => setRole('technician')}
              accessibilityRole="button"
              accessibilityState={{ selected: role === 'technician' }}
              style={[styles.segmentOption, role === 'technician' ? styles.segmentActive : null]}
            >
              <Text
                style={[
                  styles.segmentText,
                  role === 'technician' ? styles.segmentTextActive : null,
                ]}
              >
                Technician
              </Text>
            </Pressable>
          </View>

          <View style={styles.form}>
            <Input
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@company.com"
              keyboardType="email-address"
              testID="login-email"
              returnKeyType="next"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
              testID="login-password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <Button
              title="Sign in"
              onPress={handleSubmit}
              loading={submitting}
              testID="login-submit"
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New company? </Text>
            <Link href="/(auth)/signup" style={styles.footerLink}>
              Create your company account
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xxl },
  inner: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  logoWrap: { alignItems: 'center' },
  headline: {
    ...Typography.display,
    fontSize: 26,
    lineHeight: 32,
    color: Colors.textPrimary,
    marginTop: Spacing.xxxl,
  },
  sub: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    lineHeight: 23,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    padding: 4,
    marginTop: Spacing.xxl,
  },
  segmentOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderRadius: Radius.pill,
  },
  segmentActive: { backgroundColor: Colors.surface, elevation: 1 },
  segmentText: { ...Typography.buttonSmall, color: Colors.textTertiary },
  segmentTextActive: { color: Colors.textPrimary },
  form: { marginTop: Spacing.xxl },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: Spacing.xxl,
  },
  footerText: { ...Typography.bodySmall, color: Colors.textSecondary },
  footerLink: { ...Typography.bodySmall, color: Colors.accentDark, fontWeight: '700' },
});
