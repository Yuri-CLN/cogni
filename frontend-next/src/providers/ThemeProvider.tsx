'use client';

import { ThemePanel } from '@radix-ui/themes';
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { useThemePreferences } from '@/context/ThemePreferencesContext';
import { useThemeValues } from '@/hooks/useAccentColor';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { updatePreferences } = useThemePreferences();
  const themeValues = useThemeValues();

  // Store previous theme values to prevent unnecessary updates
  const prevValuesRef = useRef<{
    accentColor: string;
    grayColor: string;
    radius: string;
    panelBackground: string;
    scaling: string;
  } | null>(null);

  // Track if this is the first render
  const isFirstRenderRef = useRef(true);

  // Track if we're currently syncing to prevent recursive updates
  const isSyncingRef = useRef(false);

  // Sync ThemePanel changes back to context
  useEffect(() => {
    const currentValues = {
      accentColor: themeValues.accentColor,
      grayColor: themeValues.grayColor,
      radius: themeValues.radius,
      panelBackground: themeValues.panelBackground,
      scaling: themeValues.scaling,
    };

    // Skip sync on first render - let initial values settle
    if (isFirstRenderRef.current) {
      prevValuesRef.current = currentValues;
      isFirstRenderRef.current = false;
      return;
    }

    // Prevent recursive updates
    if (isSyncingRef.current) {
      return;
    }

    const prevValues = prevValuesRef.current;

    // Safety check - should not happen after first render
    if (!prevValues) {
      prevValuesRef.current = currentValues;
      return;
    }

    // Check if ThemePanel changed values (compare with previous values, not preferences)
    // This prevents infinite loop when preferences update causes re-render
    const hasChanged =
      prevValues.accentColor !== currentValues.accentColor ||
      prevValues.grayColor !== currentValues.grayColor ||
      prevValues.radius !== currentValues.radius ||
      prevValues.panelBackground !== currentValues.panelBackground ||
      prevValues.scaling !== currentValues.scaling;

    if (hasChanged) {
      // Update preferences immediately - visual feedback is more important than localStorage sync
      isSyncingRef.current = true;
      try {
        updatePreferences(currentValues);
        // Update ref with new values
        prevValuesRef.current = currentValues;
      } finally {
        // Reset syncing flag after state update completes
        // Use requestAnimationFrame to ensure state update is processed
        requestAnimationFrame(() => {
          isSyncingRef.current = false;
        });
      }
    }
  }, [
    themeValues.accentColor,
    themeValues.grayColor,
    themeValues.radius,
    themeValues.panelBackground,
    themeValues.scaling,
    updatePreferences,
  ]);

  return (
    <>
      {children}
      <ThemePanel defaultOpen={false} />
    </>
  );
}
