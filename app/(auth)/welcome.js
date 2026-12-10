import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Typography } from '../../constants/theme';
import LogoMark from '../../components/layout/LogoMark';
import Button from '../../components/ui/Button';

/**
 * Welcome — app launch screen (Proposal Screen 1).
 * Clean, card-free layout (LinkedIn / Airbnb pattern): logo, headline,
 * one-line subtext, two buttons. Two clear paths: owners create the
 * company account; team members sign in. Roles come from saved account
 * data (Chunk 2).
 */
export default function Welcome() {
  const router = useRouter();

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.scroll}>
      <View style={styles.inner}>
        <View style={styles.logoWrap}>
          <LogoMark size="lg" />
        </View>

        <Text style={styles.headline}>Every unit. Every visit. One complete record.</Text>
        <Text style={styles.sub}>
          Commercial HVAC projects, equipment, and service history — shared across your whole
          team.
        </Text>

        <View style={styles.actions}>
          <Button
            title="Create company account"
            onPress={() => router.push('/(auth)/signup')}
            variant="primary"
            testID="welcome-signup"
          />
          <Button
            title="Sign in"
            onPress={() => router.push('/(auth)/login')}
            variant="secondary"
            testID="welcome-login"
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xxl },
  inner: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  logoWrap: { alignItems: 'center' },
  headline: {
    ...Typography.display,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.textPrimary,
    marginTop: Spacing.xxxl,
  },
  sub: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    lineHeight: 23,
  },
  actions: { gap: Spacing.md, marginTop: Spacing.xxxl },
});
