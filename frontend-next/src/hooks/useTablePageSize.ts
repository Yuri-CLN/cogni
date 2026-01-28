'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'data-table-page-size';
const DEFAULT_PAGE_SIZE = 10;

/**
 * Hook for managing table page size with localStorage persistence
 * All tables share the same page size preference
 */
export const useTablePageSize = (initialPageSize?: number) => {
  // Use default value for SSR hydration consistency
  // Will be updated from localStorage on client after mount
  const defaultPageSize = initialPageSize || DEFAULT_PAGE_SIZE;
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);

  // Load page size from localStorage on client mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedSize = parseInt(stored, 10);
        if (parsedSize > 0 && parsedSize !== defaultPageSize) {
          setPageSize(parsedSize);
        }
      }
    } catch (error) {
      // Ignore localStorage errors
    }
  }, [defaultPageSize]);

  // Save page size to localStorage whenever it changes
  const updatePageSize = useCallback((newPageSize: number) => {
    if (newPageSize > 0) {
      setPageSize((prevSize) => {
        if (prevSize === newPageSize) return prevSize; // Prevent unnecessary updates

        try {
          localStorage.setItem(STORAGE_KEY, newPageSize.toString());
        } catch (error) {
          // Ignore localStorage errors
        }

        return newPageSize;
      });
    }
  }, []);

  // Listen for localStorage changes from other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        const newSize = parseInt(e.newValue, 10);
        if (newSize > 0) {
          setPageSize(newSize);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return {
    pageSize,
    setPageSize: updatePageSize,
  };
};
