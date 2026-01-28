'use client';

import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>('system');
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Get saved theme from localStorage
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as ThemeMode;
      if (savedTheme) {
        setThemeState(savedTheme);
      }

      // Listen for system theme changes
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        setSystemTheme(e.matches ? 'dark' : 'light');
      };

      setSystemTheme(mediaQuery.matches ? 'dark' : 'light');
      mediaQuery.addEventListener('change', handleChange);

      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    return undefined;
  }, []);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);

    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme);

      // Apply theme to document
      const root = document.documentElement;
      const currentTheme = newTheme === 'system' ? systemTheme : newTheme;

      root.classList.remove('light', 'dark');
      root.classList.add(currentTheme);
    }
  };

  const currentTheme = theme === 'system' ? systemTheme : theme;

  return {
    theme,
    setTheme,
    systemTheme,
    mounted,
    resolvedTheme: currentTheme,
  };
}
