'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface UseViewModeOptions<T extends string> {
  /** Key for localStorage (required) */
  storageKey: string;
  /** Default view mode value */
  defaultView: T;
  /** Array of valid view mode values */
  validViews: readonly T[];
  /** Query parameter name (default: 'view') */
  queryParam?: string;
  /** Pathname for router.push (default: current pathname) */
  pathname?: string;
  /** Always include query parameter in URL, even for default value (default: false) */
  alwaysIncludeQueryParam?: boolean;
}

export interface UseViewModeReturn<T extends string> {
  /** Current view mode */
  viewMode: T;
  /** Function to set view mode programmatically */
  setViewMode: (value: T) => void;
  /** Handler for SegmentedControl onValueChange */
  handleViewModeChange: (value: string) => void;
}

/**
 * Universal hook for managing view modes with URL query params and localStorage
 *
 * Priority: URL → localStorage → defaultView
 *
 * @example
 * ```tsx
 * const { viewMode, handleViewModeChange } = useViewMode({
 *   storageKey: 'projects-view-mode',
 *   defaultView: 'table',
 *   validViews: ['table', 'dashboard'] as const,
 * });
 * ```
 */
export function useViewMode<T extends string>(
  options: UseViewModeOptions<T>,
): UseViewModeReturn<T> {
  const {
    storageKey,
    defaultView,
    validViews,
    queryParam = 'view',
    pathname: providedPathname,
    alwaysIncludeQueryParam = false,
  } = options;

  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPathname = usePathname();
  const pathname = providedPathname || currentPathname;

  // Helper function to get value from localStorage
  const getStoredValue = useCallback((): T | null => {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored && validViews.includes(stored as T)) {
        return stored as T;
      }
    } catch (_error) {
      // Ignore localStorage errors
    }

    return null;
  }, [storageKey, validViews]);

  // Helper function to save value to localStorage
  const saveToStorage = useCallback(
    (value: T) => {
      if (typeof window === 'undefined') {
        return;
      }

      try {
        localStorage.setItem(storageKey, value);
      } catch (_error) {
        // Ignore localStorage errors
      }
    },
    [storageKey],
  );

  // Compute viewMode from URL: URL → localStorage → default
  // This is the source of truth for what viewMode should be based on URL
  const urlBasedViewMode = useMemo((): T => {
    const urlValue = searchParams.get(queryParam);
    if (urlValue && validViews.includes(urlValue as T)) {
      return urlValue as T;
    }
    // No parameter in URL means defaultView
    return defaultView;
  }, [searchParams, queryParam, validViews, defaultView]);

  // Get initial value: URL → localStorage → default
  const getInitialValue = useCallback((): T => {
    // Check URL first
    const urlValue = searchParams.get(queryParam);
    if (urlValue && validViews.includes(urlValue as T)) {
      // Save URL value to localStorage for consistency
      saveToStorage(urlValue as T);
      return urlValue as T;
    }

    // Check localStorage
    const storedValue = getStoredValue();
    if (storedValue) {
      return storedValue;
    }

    // Use default
    return defaultView;
  }, [searchParams, queryParam, validViews, getStoredValue, saveToStorage, defaultView]);

  // Compute and store initial value in ref to use in initialization effect
  const initialValueRef = useRef<T | null>(null);
  if (initialValueRef.current === null) {
    initialValueRef.current = getInitialValue();
  }
  const [viewMode, setViewModeState] = useState<T>(initialValueRef.current);

  // Ref to track the last value we set programmatically (to avoid syncing back from URL)
  const lastSetValueRef = useRef<T | null>(null);

  // Initialize query param if alwaysIncludeQueryParam is true and param is missing
  // Use the initial value from ref to avoid flickering - this ensures URL matches the initial render
  useEffect(() => {
    if (
      alwaysIncludeQueryParam &&
      !searchParams.get(queryParam) &&
      initialValueRef.current !== null
    ) {
      // Mark that we're initializing to prevent sync back from URL
      lastSetValueRef.current = initialValueRef.current;

      const params = new URLSearchParams(searchParams.toString());
      params.set(queryParam, initialValueRef.current);
      const queryString = params.toString();
      const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
      router.replace(newUrl, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on mount

  // Sync state with URL changes - this handles external URL changes (back button, direct navigation, etc.)
  useEffect(() => {
    // Skip sync if we're currently updating programmatically
    // This prevents syncing back from URL during our own update (especially during async router.replace)
    if (lastSetValueRef.current !== null) {
      // If URL has been updated to match our value, clear the ref
      if (lastSetValueRef.current === urlBasedViewMode) {
        lastSetValueRef.current = null;
      }
      // In any case, don't sync while we're updating programmatically
      return;
    }

    // Only sync if URL-based viewMode differs from current state
    // This prevents loops while ensuring we stay in sync with URL
    if (urlBasedViewMode !== viewMode) {
      // This is an external URL change (back button, direct navigation, etc.)
      setViewModeState(urlBasedViewMode);
      // Save to localStorage for consistency
      saveToStorage(urlBasedViewMode);
    }
  }, [urlBasedViewMode, viewMode, saveToStorage]);

  // Function to update view mode
  const setViewMode = useCallback(
    (value: T) => {
      if (!validViews.includes(value)) {
        console.warn(`Invalid view mode: ${value}. Valid values: ${validViews.join(', ')}`);
        return;
      }

      // Track that we're setting this value programmatically
      // This prevents syncing back from URL during our own update
      lastSetValueRef.current = value;

      // Update state immediately for responsive UI
      // This ensures SegmentedControl updates immediately
      setViewModeState(value);

      // Save to localStorage immediately
      saveToStorage(value);

      // Update URL
      const params = new URLSearchParams(searchParams.toString());
      if (alwaysIncludeQueryParam) {
        // Always set query param, even for default value
        params.set(queryParam, value);
      } else {
        // Remove query param if it's the default value (existing behavior)
        if (value === defaultView) {
          params.delete(queryParam);
        } else {
          params.set(queryParam, value);
        }
      }

      // Build new URL - always include pathname, add query string only if params exist
      const queryString = params.toString();
      const newUrl = queryString ? `${pathname}?${queryString}` : pathname;

      // Update URL using router.replace
      // This ensures Next.js router and searchParams are updated
      router.replace(newUrl, { scroll: false });

      // The ref will be cleared by the useEffect when URL updates to match our value
    },
    [
      validViews,
      defaultView,
      queryParam,
      pathname,
      router,
      searchParams,
      saveToStorage,
      alwaysIncludeQueryParam,
    ],
  );

  // Handler for SegmentedControl (accepts string, validates and converts to T)
  const handleViewModeChange = useCallback(
    (value: string) => {
      if (validViews.includes(value as T)) {
        setViewMode(value as T);
      } else {
        console.warn(`Invalid view mode: ${value}. Valid values: ${validViews.join(', ')}`);
      }
    },
    [validViews, setViewMode],
  );

  return {
    viewMode,
    setViewMode,
    handleViewModeChange,
  };
}
