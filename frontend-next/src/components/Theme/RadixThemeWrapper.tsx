'use client';

import { Theme as RadixTheme } from '@radix-ui/themes';
import type { ReactNode } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { useThemePreferences } from '@/context/ThemePreferencesContext';

interface RadixThemeWrapperProps {
  children: ReactNode;
}

export function RadixThemeWrapper({ children }: RadixThemeWrapperProps) {
  // Get preferences from context - single source of truth
  const { preferences } = useThemePreferences();
  type RadixThemeProps = ComponentPropsWithoutRef<typeof RadixTheme>;

  return (
    <RadixTheme
      appearance='inherit'
      accentColor={preferences.accentColor as RadixThemeProps['accentColor']}
      grayColor={preferences.grayColor as RadixThemeProps['grayColor']}
      radius={preferences.radius as RadixThemeProps['radius']}
      panelBackground={preferences.panelBackground as RadixThemeProps['panelBackground']}
      scaling={preferences.scaling as RadixThemeProps['scaling']}
    >
      {children}
    </RadixTheme>
  );
}
