'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  type DateTimeViewMode,
  loadDateTimePreference,
  saveDateTimePreference,
} from './dateTimePreferences';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function isDateTimeViewMode(value: unknown): value is DateTimeViewMode {
  return value === 'relative' || value === 'absolute';
}

// Global state for DateTimeCell view mode - shared across all components
let globalViewMode: DateTimeViewMode = 'relative';
const listeners = new Set<(mode: DateTimeViewMode) => void>();

// Initialize from localStorage
const initViewMode = () => {
  if (typeof window !== 'undefined') {
    globalViewMode = loadDateTimePreference();
  }
};

// Notify all listeners of view mode change
const notifyListeners = (mode: DateTimeViewMode) => {
  listeners.forEach((listener) => listener(mode));
};

// Initialize on module load
if (typeof window !== 'undefined') {
  initViewMode();
}

/**
 * Hook for managing DateTimeCell view mode with global synchronization
 * All DateTimeCell components share the same view mode preference
 */
export const useDateTimeViewMode = () => {
  const [viewMode, setViewModeState] = useState<DateTimeViewMode>(() => {
    return typeof window !== 'undefined' ? globalViewMode : 'relative';
  });

  // Subscribe to global state changes
  useEffect(() => {
    // Set initial state
    setViewModeState(globalViewMode);

    // Subscribe to changes
    const listener = (mode: DateTimeViewMode) => {
      setViewModeState(mode);
    };

    listeners.add(listener);

    // Listen for storage changes from other tabs/windows
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'datetime-cell-view-preference' && e.newValue) {
        try {
          const parsed: unknown = JSON.parse(e.newValue) as unknown;
          if (isRecord(parsed) && isDateTimeViewMode(parsed.viewMode)) {
            globalViewMode = parsed.viewMode;
            notifyListeners(parsed.viewMode);
          }
        } catch (error) {
          console.error('Failed to parse storage change:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Update view mode function
  const setViewMode = useCallback((newMode: DateTimeViewMode) => {
    globalViewMode = newMode;
    saveDateTimePreference(newMode);
    notifyListeners(newMode);
  }, []);

  return {
    viewMode,
    setViewMode,
  };
};
