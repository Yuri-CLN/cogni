'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect } from 'react';
import { getRouteLabelWithFallback } from '@/constants/routeLabels';

export interface UsePageTitleOptions {
  /**
   * Title of the section/page. If not provided, will be automatically determined from the route.
   */
  title?: string;
  /**
   * Dynamic title (e.g., project name, user name). Will be prepended to the section title.
   */
  dynamicTitle?: string | null;
  /**
   * Format of the title
   * - 'section-first': "Section | CogDebrief" or "Dynamic | Section | CogDebrief"
   * - 'cogdebrief-first': "CogDebrief | Section" or "CogDebrief | Section | Dynamic"
   * - 'section-only': "Section" or "Dynamic | Section"
   */
  format?: 'section-first' | 'cogdebrief-first' | 'section-only';
}

const APP_NAME = 'CogDebrief';

/**
 * Hook for managing page title (document.title)
 * Automatically determines section title from route if not provided
 * Supports dynamic titles for pages with parameters
 *
 * @example
 * // Automatic title from route
 * usePageTitle();
 *
 * @example
 * // Explicit section title
 * usePageTitle({ title: 'Projects' });
 *
 * @example
 * // Dynamic title
 * usePageTitle({ dynamicTitle: project?.name, title: 'Projects' });
 */
export function usePageTitle(options: UsePageTitleOptions = {}) {
  const { title, dynamicTitle, format = 'section-first' } = options;
  const pathname = usePathname();

  const updateTitle = useCallback(() => {
    // Determine section title
    const sectionTitle = title || getRouteLabelWithFallback(pathname);

    // Build title parts
    const parts: string[] = [];

    if (format === 'cogdebrief-first') {
      parts.push(APP_NAME);
      if (sectionTitle) parts.push(sectionTitle);
      if (dynamicTitle) parts.push(dynamicTitle);
    } else if (format === 'section-only') {
      if (dynamicTitle) parts.push(dynamicTitle);
      if (sectionTitle) parts.push(sectionTitle);
    } else {
      // section-first (default)
      if (dynamicTitle) parts.push(dynamicTitle);
      if (sectionTitle) parts.push(sectionTitle);
      parts.push(APP_NAME);
    }

    // Join parts with separator
    const fullTitle = parts.filter(Boolean).join(' | ');

    // Update document title
    if (typeof document !== 'undefined') {
      document.title = fullTitle;
    }
  }, [pathname, title, dynamicTitle, format]);

  // Use useLayoutEffect to set title synchronously before paint
  useLayoutEffect(() => {
    updateTitle();
  }, [updateTitle]);

  // Also update title after a short delay to ensure it overrides any Next.js metadata
  useEffect(() => {
    updateTitle();

    // Set a timeout to re-apply title in case Next.js overwrites it
    const timeoutId = setTimeout(() => {
      updateTitle();
    }, 100);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [updateTitle]);
}
