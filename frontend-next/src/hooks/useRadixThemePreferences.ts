/**
 * Utilities for working with Radix UI theme preferences in localStorage and cookies
 * Main logic moved to ThemePreferencesContext - this file only contains utilities
 */

export interface RadixThemePreferences {
  accentColor: string;
  grayColor: string;
  radius: string;
  panelBackground: string;
  scaling: string;
}

const STORAGE_KEY = 'radix-theme-preferences';
const COOKIE_KEY = 'radix-theme-preferences';

export const DEFAULT_PREFERENCES: RadixThemePreferences = {
  accentColor: 'blue',
  grayColor: 'sand',
  radius: 'large',
  panelBackground: 'solid',
  scaling: '100%',
};

/**
 * Load theme preferences from cookies (works on server and client)
 * @param cookieValue - Optional cookie value string (for server-side usage)
 */
export function loadThemePreferencesFromCookies(
  cookieValue?: string | null,
): RadixThemePreferences {
  let cookieStr: string | null = null;

  if (cookieValue !== undefined) {
    // Server-side: use provided cookie value
    cookieStr = cookieValue;
  } else if (typeof document !== 'undefined') {
    // Client-side: read from document.cookie
    const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_KEY}=([^;]*)`));
    cookieStr = match ? decodeURIComponent(match[1]) : null;
  }

  if (!cookieStr) {
    return DEFAULT_PREFERENCES;
  }

  try {
    const parsed = JSON.parse(cookieStr) as Partial<RadixThemePreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
    };
  } catch (error) {
    console.warn('Failed to parse theme preferences from cookie:', error);
    return DEFAULT_PREFERENCES;
  }
}

/**
 * Save theme preferences to cookies (client-side only)
 * @param preferences - Full theme preferences object (not partial)
 */
export function saveThemePreferencesToCookies(
  preferences: RadixThemePreferences,
): void {
  if (typeof document === 'undefined') {
    return;
  }

  try {
    const cookieValue = JSON.stringify(preferences);
    // Set cookie with 1 year expiration
    const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `${COOKIE_KEY}=${encodeURIComponent(cookieValue)}; path=/; expires=${expires}; samesite=lax`;
  } catch (error) {
    console.warn('Failed to save theme preferences to cookie:', error);
  }
}

/**
 * Load saved theme preferences from localStorage (client-side only)
 */
export function loadThemePreferences(): RadixThemePreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_PREFERENCES;
  }

  // First try to load from cookies (for SSR hydration consistency)
  const cookiePrefs = loadThemePreferencesFromCookies();
  if (cookiePrefs !== DEFAULT_PREFERENCES) {
    // Sync localStorage with cookies if they differ
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cookiePrefs));
    } catch (error) {
      console.warn('Failed to sync localStorage with cookie preferences:', error);
    }
    return cookiePrefs;
  }

  // Fallback to localStorage
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<RadixThemePreferences>;
      const prefs = {
        ...DEFAULT_PREFERENCES,
        ...parsed,
      };
      // Sync cookies with localStorage
      saveThemePreferencesToCookies(prefs);
      return prefs;
    }
  } catch (error) {
    console.warn('Failed to load theme preferences from localStorage:', error);
  }

  return DEFAULT_PREFERENCES;
}

/**
 * Save theme preferences to localStorage and cookies
 */
export function saveThemePreferences(preferences: Partial<RadixThemePreferences>): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const current = loadThemePreferences();
    const updated = { ...current, ...preferences };
    // Save to both localStorage and cookies
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    saveThemePreferencesToCookies(updated);
  } catch (error) {
    console.warn('Failed to save theme preferences:', error);
  }
}
