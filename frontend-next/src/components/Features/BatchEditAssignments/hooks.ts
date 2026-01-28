import { useMemo } from 'react';
import type { Assignment } from '@/types/AppData';

export const useSourceLocaleOptions = (
  projectId: string,
  data: {
    projectsCache?: {
      projects?: Array<{
        id: string;
        parameters?: {
          files_to_translate?: Array<{ source_language?: string }>;
        };
      }>;
    };
  },
  nLocales: unknown[],
  assignments: Assignment[],
): Array<{ value: string; label: string }> => {
  return useMemo(() => {
    const projectsCache = data.projectsCache?.projects || [];
    const project = projectsCache.find((p) => p.id === projectId);

    // Get source locales from project's files_to_translate
    const filesToTranslate = project?.parameters?.files_to_translate || [];
    const sourceLanguageCodes = Array.from(
      new Set(
        filesToTranslate
          .map((file) => file.source_language)
          .filter((lang): lang is string => Boolean(lang)),
      ),
    );

    // Get available locales from the system
    const availableLocales = nLocales || [];

    // Also include locales from assignments (convert to codes if needed)
    const assignmentSourceLocales = Array.from(
      new Set(
        assignments
          .map((a) => {
            const sourceLocale = a.source_locale;
            // If it's an object, extract the code
            if (typeof sourceLocale === 'object' && sourceLocale && 'code' in sourceLocale) {
              return (sourceLocale as { code: string }).code;
            }
            // If it's a string, use it as is
            if (typeof sourceLocale === 'string') {
              return sourceLocale;
            }
            return null;
          })
          .filter((locale): locale is string => Boolean(locale)),
      ),
    );

    // Combine project source locales and assignment source locales
    const allSourceLanguageCodes = Array.from(
      new Set([...sourceLanguageCodes, ...assignmentSourceLocales]),
    );

    // Convert source language codes to locale IDs
    const sourceLocaleIds = allSourceLanguageCodes
      .map((sourceCode) => {
        const locale = availableLocales.find((l) => {
          const localeObj = l as { code?: string; value?: string };
          return localeObj.code === sourceCode || localeObj.value === sourceCode;
        }) as { id: string | number; label?: string } | undefined;
        return locale?.id || sourceCode;
      })
      .filter(Boolean);

    return sourceLocaleIds.map((localeId) => {
      // Find the locale object for display name
      const locale = availableLocales.find((l) => {
        const localeObj = l as { id?: string | number };
        return localeObj.id === localeId;
      }) as { id: string | number; label?: string } | undefined;
      return {
        value: String(localeId),
        label: locale?.label || `Locale ${localeId}`,
      };
    });
  }, [projectId, data, nLocales, assignments]);
};

export const useTargetLocaleOptions = (
  projectId: string,
  data: {
    projectsCache?: {
      projects?: Array<{
        id: string;
        translate?: string[];
      }>;
    };
  },
  nLocales: unknown[],
  assignments: Assignment[],
): Array<{ value: string; label: string }> => {
  return useMemo(() => {
    const projectsCache = data.projectsCache?.projects || [];
    const project = projectsCache.find((p) => p.id === projectId);

    // Get project's translate array (locale codes like "en-US")
    const projectLocaleCodes = project?.translate || [];

    // Get available locales from the system
    const availableLocales = nLocales || [];

    // Filter available locales by project's translate codes
    const filteredLocales = availableLocales.filter((locale) => {
      const localeObj = locale as { code?: string; value?: string };
      return projectLocaleCodes.includes(localeObj.code || localeObj.value || '');
    });

    // Also include locales from assignments (convert to codes if needed)
    const assignmentLocales = Array.from(
      new Set(
        assignments
          .map((a) => {
            const targetLocale = a.target_locale;
            // If it's an object, extract the code
            if (typeof targetLocale === 'object' && targetLocale && 'code' in targetLocale) {
              return (targetLocale as { code: string }).code;
            }
            // If it's a string, use it as is
            if (typeof targetLocale === 'string') {
              return targetLocale;
            }
            return null;
          })
          .filter((locale): locale is string => Boolean(locale)),
      ),
    );

    // Convert assignment locale codes to IDs
    const assignmentLocaleIds = assignmentLocales.map((localeCode) => {
      const locale = availableLocales.find((l) => {
        const localeObj = l as { code?: string; value?: string };
        return localeObj.code === localeCode || localeObj.value === localeCode;
      }) as { id: string | number; label?: string } | undefined;
      return locale?.id || localeCode;
    });

    // Combine filtered project locales and assignment locales
    const allLocaleIds = Array.from(
      new Set([
        ...filteredLocales
          .map((locale) => {
            const localeObj = locale as { id?: string | number };
            return localeObj.id;
          })
          .filter((id): id is string | number => id !== undefined),
        ...assignmentLocaleIds,
      ]),
    );

    return allLocaleIds.map((localeId) => {
      // Find the locale object for display name
      const locale = availableLocales.find((l) => {
        const localeObj = l as { id?: string | number };
        return localeObj.id === localeId;
      }) as { id: string | number; label?: string } | undefined;
      return {
        value: String(localeId),
        label: locale?.label || `Locale ${localeId}`,
      };
    });
  }, [projectId, data, nLocales, assignments]);
};
