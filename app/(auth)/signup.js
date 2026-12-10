import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Colors, Spacing, Typography } from '../../constants/theme';
import LogoMark from '../../components/layout/LogoMark';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';

/**
 * Company setup (Proposal Screen 1 + Feature 1).
 * The owner fills in company details and creates the company account.
 * After setup, the owner enters the administrator workspace.
 * Technicians are added later by the admin — never from this screen.
 * Clean, card-free layout: logo, headline, form, one primary action.
 * Accepts any input for now; real account creation arrives in Chunk 2.
 */
export default function Signup() {
  const router = useRouter();
  const { signInAs } = useAuth();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      signInAs('admin');
      router.replace('/(admin)');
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

          <Text style={styles.headline}>Set up your company</Text>
          <Text style={styles.sub}>
            Create the owner account. Your technicians join later with their own sign-ins.
          </Text>

          <View style={styles.form}>
            <Input
              label="Your full name"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Marcus Thompson"
              autoCapitalize="words"
              testID="signup-name"
              returnKeyType="next"
            />
            <Input
              label="Company name"
              value={company}
              onChangeText={setCompany}
              placeholder="e.g. Summit Commercial HVAC"
              autoCapitalize="words"
              testID="signup-company"
              returnKeyType="next"
            />
            <Input
              label="Work email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@company.com"
              keyboardType="email-address"
              testID="signup-email"
              returnKeyType="next"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Choose a password"
              secureTextEntry
              testID="signup-password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <Button
              title="Create company account"
              onPress={handleSubmit}
              loading={submitting}
              testID="signup-submit"
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" style={styles.footerLink}>
              Sign in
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
  form: { marginTop: Spacing.xxxl },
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
