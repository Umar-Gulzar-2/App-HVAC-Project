import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Colors, Spacing, Typography } from '../constants/theme';

export default function NotFound() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.message}>The screen you are looking for does not exist.</Text>
      <Link href="/" style={styles.link}>
        Go to Home
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxl, backgroundColor: Colors.background },
  title: { ...Typography.heading, color: Colors.textPrimary, marginBottom: Spacing.sm },
  message: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.xl, textAlign: 'center' },
  link: { ...Typography.bodyStrong, color: Colors.accentDark },
});
