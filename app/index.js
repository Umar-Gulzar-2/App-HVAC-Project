import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

/**
 * Entry route — routes by sign-in state and role (Proposal Screen 1).
 * Signed out → welcome. Admin → admin workspace. Technician → tech workspace.
 */
export default function Index() {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuth();

  useEffect(() => {
    const t = setTimeout(() => {
      if (!isAuthenticated) {
        router.replace('/(auth)/welcome');
      } else if (isAdmin) {
        router.replace('/(admin)');
      } else {
        router.replace('/(tech)');
      }
    }, 400);
    return () => clearTimeout(t);
  }, [isAuthenticated, isAdmin, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
