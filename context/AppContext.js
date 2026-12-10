/**
 * AppContext — global UI state for Chunk 1.
 * Uses useReducer as required by the course outline.
 * Holds only lightweight UI state; server data will live in Firestore (Chunk 2+).
 */
import React, { createContext, useContext, useMemo, useReducer } from 'react';

const AppContext = createContext(null);

const initialState = {
  // Demo role preview: 'admin' | 'technician'
  previewRole: 'admin',
  // Whether mock data is shown (true in Chunk 1, false once Firestore is live)
  useMockData: true,
  // Last error message for global display (null when none)
  lastError: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_PREVIEW_ROLE':
      return { ...state, previewRole: action.payload };
    case 'SET_USE_MOCK_DATA':
      return { ...state, useMockData: action.payload };
    case 'SET_ERROR':
      return { ...state, lastError: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, lastError: null };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const value = useMemo(
    () => ({
      state,
      setPreviewRole: (role) => dispatch({ type: 'SET_PREVIEW_ROLE', payload: role }),
      setUseMockData: (v) => dispatch({ type: 'SET_USE_MOCK_DATA', payload: v }),
      setError: (msg) => dispatch({ type: 'SET_ERROR', payload: msg }),
      clearError: () => dispatch({ type: 'CLEAR_ERROR' }),
    }),
    [state]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export default AppContext;
