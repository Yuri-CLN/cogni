'use client';

import { useThemeContext } from '@radix-ui/themes';

/**
 * Custom hook to get the current accent color from the theme context
 * @returns The current accent color as a string (e.g., 'blue', 'red', 'green', etc.)
 */
export function useAccentColor(): string {
  const themeContext = useThemeContext();
  return themeContext.accentColor;
}

/**
 * Custom hook to get all theme values
 * @returns Object containing all theme values including accent color
 */
export function useThemeValues() {
  const themeContext = useThemeContext();
  
  return {
    accentColor: themeContext.accentColor,
    grayColor: themeContext.grayColor,
    resolvedGrayColor: themeContext.resolvedGrayColor,
    appearance: themeContext.appearance,
    panelBackground: themeContext.panelBackground,
    radius: themeContext.radius,
    scaling: themeContext.scaling,
  };
} 
