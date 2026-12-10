/**
 * AuthContext — Chunk 1 TEMPORARY version.
 *
 * Purpose in Chunk 1: let us preview navigation and role-based screens
 * without Firebase. A simple role switcher simulates Admin vs Technician.
 *
 * In Chunk 2 this will be replaced with real Firebase Authentication,
 * session persistence (SecureStore), and Firestore role checks.
 * The context shape (user, role, isAuthenticated, signIn, signOut)
 * is kept stable so screens do not need to change later.
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { MOCK_USERS } from '../constants/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Start signed out so the app opens on Welcome (Proposal Screen 1).
  // Chunk 2 will restore the real Firebase session here.
  const [currentUser, setCurrentUser] = useState(null);

  const signInAs = useCallback((role) => {
    setCurrentUser(role === 'technician' ? MOCK_USERS.technician : MOCK_USERS.admin);
  }, []);

  const signOut = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user: currentUser,
      role: currentUser?.role || null,
      isAuthenticated: Boolean(currentUser),
      isAdmin: currentUser?.role === 'admin',
      isTechnician: currentUser?.role === 'technician',
      signInAs,
      signOut,
      // Chunk 2 will add: loading, signIn, signUp, restoreSession
      isDemoMode: true,
    }),
    [currentUser, signInAs, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
