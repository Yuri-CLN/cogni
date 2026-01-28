'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import type { RadixThemePreferences } from '@/hooks/useRadixThemePreferences';
import {
  DEFAULT_PREFERENCES,
  loadThemePreferences,
  saveThemePreferences,
} from '@/hooks/useRadixThemePreferences';

interface ThemePreferencesContextValue {
  preferences: RadixThemePreferences;
  updatePreferences: (newPreferences: Partial<RadixThemePreferences>) => void;
  resetPreferences: () => void;
}

const ThemePreferencesContext = createContext<ThemePreferencesContextValue | undefined>(undefined);

interface ThemePreferencesProviderProps {
  children: ReactNode;
  initialPreferences?: RadixThemePreferences;
}

export function ThemePreferencesProvider({
  children,
  initialPreferences,
}: ThemePreferencesProviderProps) {
  // Start with initial preferences from server (via cookies) or default preferences
  // This ensures SSR and client hydration match, preventing hydration errors
  const [preferences, setPreferences] = useState<RadixThemePreferences>(() => {
    // Use initial preferences from server if provided (for SSR hydration consistency)
    if (initialPreferences) {
      return initialPreferences;
    }
    // Try to load from localStorage/cookies immediately on client side
    if (typeof window !== 'undefined') {
      return loadThemePreferences();
    }
    return DEFAULT_PREFERENCES;
  });
  const [mounted, setMounted] = useState(false);

  // Load preferences from localStorage on mount and update if different
  useEffect(() => {
    setMounted(true);
    const savedPreferences = loadThemePreferences();
    // Only update if preferences actually changed to avoid unnecessary re-renders
    setPreferences((prev) => {
      if (
        prev.accentColor !== savedPreferences.accentColor ||
        prev.grayColor !== savedPreferences.grayColor ||
        prev.radius !== savedPreferences.radius ||
        prev.panelBackground !== savedPreferences.panelBackground ||
        prev.scaling !== savedPreferences.scaling
      ) {
        return savedPreferences;
      }
      return prev;
    });
  }, []);

  // Listen to storage events for cross-tab synchronization
  useEffect(() => {
    if (!mounted) return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'radix-theme-preferences' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as RadixThemePreferences;
          setPreferences(parsed);
        } catch (error) {
          console.warn('Failed to parse theme preferences from storage event:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [mounted]);

  const updatePreferences = useCallback((newPreferences: Partial<RadixThemePreferences>) => {
    setPreferences((prevPreferences) => {
      const updated = { ...prevPreferences, ...newPreferences };
      saveThemePreferences(newPreferences);
      return updated;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
    saveThemePreferences(DEFAULT_PREFERENCES);
  }, []);

  // Always render children with default preferences if not loaded yet
  // This ensures Theme context is always available, preventing CSS variable issues
  return (
    <ThemePreferencesContext.Provider
      value={{
        preferences,
        updatePreferences,
        resetPreferences,
      }}
    >
      {children}
    </ThemePreferencesContext.Provider>
  );
}

export function useThemePreferences() {
  const context = useContext(ThemePreferencesContext);
  if (context === undefined) {
    throw new Error('useThemePreferences must be used within ThemePreferencesProvider');
  }
  return context;
}
