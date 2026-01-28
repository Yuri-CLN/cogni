'use client';

import { Theme } from '@radix-ui/themes';
import type { ComponentPropsWithoutRef } from 'react';
import type { ReactNode } from 'react';
import { ToastContainer as Toaster } from '@/components/Toaster';
import { useThemePreferences } from '@/context/ThemePreferencesContext';
import { useScale } from '@/providers/ScaleProvider';

export function ClientThemeWrapper({ children }: { children: ReactNode }) {
  const { scale } = useScale();
  // Get preferences from context - single source of truth
  const { preferences } = useThemePreferences();
  type ThemeProps = ComponentPropsWithoutRef<typeof Theme>;

  return (
    <Theme
      accentColor={preferences.accentColor as ThemeProps['accentColor']}
      grayColor={preferences.grayColor as ThemeProps['grayColor']}
      radius={preferences.radius as ThemeProps['radius']}
      hasBackground={false}
      panelBackground={preferences.panelBackground as ThemeProps['panelBackground']}
      scaling={scale} // Use scale from ScaleProvider (has priority over saved scaling)
    >
      {children}
      <Toaster />
    </Theme>
  );
}
