import { useCallback, useRef, useState } from 'react';
import { CACHE_DURATIONS, isCacheValid, logCacheAction } from '@/context/utils';
import type { AppData, LocaleOption } from '@/types/AppData';

interface UseLocalesOptions {
  data: AppData;
  setData: (data: AppData) => void;
}

interface UseLocalesReturn {
  locales: LocaleOption[];
  localesLoading: boolean;
  getLocales: () => Promise<LocaleOption[]>;
  refreshLocales: () => Promise<void>;
}

export const useLocales = ({ data, setData }: UseLocalesOptions): UseLocalesReturn => {
  const [localesLoading, setLocalesLoading] = useState<boolean>(false);

  const isRecord = (value: unknown): value is Record<string, unknown> => {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  };

  // Immediate request state tracking (synchronous)
  const requestStateRef = useRef({
    localesRequesting: false,
  });

  const getDefaultLocaleOptions = (): LocaleOption[] => [
    { value: 'en', label: 'English' },
    { value: 'uk', label: 'Ukrainian' },
    { value: 'ru', label: 'Russian' },
    { value: 'de', label: 'German' },
    { value: 'fr', label: 'French' },
    { value: 'es', label: 'Spanish' },
    { value: 'it', label: 'Italian' },
    { value: 'pl', label: 'Polish' },
    { value: 'cs', label: 'Czech' },
  ];

  const getLocales = useCallback(async (): Promise<LocaleOption[]> => {
    // Immediate synchronous deduplication check
    if (requestStateRef.current.localesRequesting || localesLoading) {
      logCacheAction('hit', 'locales', 'already requesting');
      return data.locales?.locales || getDefaultLocaleOptions();
    }

    try {
      // Set synchronous flag immediately to prevent other calls
      requestStateRef.current.localesRequesting = true;
      setLocalesLoading(true);

      // Check cache first
      const cachedLocales = data.locales;
      if (cachedLocales && isCacheValid(cachedLocales.timestamp, CACHE_DURATIONS.LOCALES)) {
        logCacheAction('hit', 'locales', `${cachedLocales.locales.length} items`);
        return cachedLocales.locales;
      }

      logCacheAction('miss', 'locales', 'fetching from API');

      // Fetch from API if not in cache or cache is expired
      const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
      const response = await fetch(buildApiUrl(API_ENDPOINTS.LOCALES));

      if (!response.ok) {
        throw new Error(`Failed to fetch locales: ${response.status}`);
      }

      const resultUnknown: unknown = await response.json();
      const result = isRecord(resultUnknown) ? resultUnknown : null;
      const localesRaw = result ? result.locales : undefined;

      if (Array.isArray(localesRaw) && localesRaw.length > 0) {
        const formattedLocales: LocaleOption[] = localesRaw
          .map((item): LocaleOption | null => {
            if (!isRecord(item)) return null;
            const id = typeof item.id === 'string' ? item.id : undefined;
            const name = typeof item.name === 'string' ? item.name : undefined;
            if (!id || !name) return null;

            const nativeName = typeof item.native_name === 'string' ? item.native_name : undefined;
            const symbol = typeof item.symbol === 'string' ? item.symbol : undefined;

            return {
              value: id, // Use the locale ID (e.g., "en-US") as the value
              label: name, // Use the display name (e.g., "English (US)")
              id,
              nativeName,
              code: id, // Use the locale ID as the code
              symbol,
              rawName: name,
              customFields: {
                code: id,
                native_name: nativeName,
                symbol,
                direction: item.direction,
                standard: item.standard,
                models_codes: item.models_codes,
              },
            };
          })
          .filter((x): x is LocaleOption => Boolean(x));

        // Update cache in data
        const updatedData = {
          ...data,
          locales: {
            locales: formattedLocales,
            timestamp: Date.now(),
          },
        };

        // Save to localStorage
        const { writeDataToStorage } = await import('@/services/mock/localStorage');
        writeDataToStorage(updatedData);
        setData(updatedData);

        logCacheAction('set', 'locales', `${formattedLocales.length} items cached`);
        return formattedLocales;
      } else {
        // Fallback to default options if API fails
        logCacheAction('miss', 'locales', 'API returned empty, using defaults');
        return getDefaultLocaleOptions();
      }
    } catch (error) {
      console.error('Error fetching locales:', error);
      logCacheAction(
        'miss',
        'locales',
        `error: ${error instanceof Error ? error.message : String(error)}`,
      );
      // Fallback to default options if API fails
      return getDefaultLocaleOptions();
    } finally {
      requestStateRef.current.localesRequesting = false;
      setLocalesLoading(false);
    }
  }, [data, setData, localesLoading]);

  const refreshLocales = async (): Promise<void> => {
    try {
      setLocalesLoading(true);

      // Force refresh by removing cache
      const updatedData = {
        ...data,
        locales: undefined,
      };

      const { writeDataToStorage } = await import('@/services/mock/localStorage');
      writeDataToStorage(updatedData);
      setData(updatedData);

      logCacheAction('clear', 'locales', 'forced refresh');

      // Fetch fresh data
      await getLocales();
    } catch (error) {
      console.error('Error refreshing locales:', error);
    } finally {
      setLocalesLoading(false);
    }
  };

  // Computed locales value
  const locales = data.locales?.locales || [];

  return {
    locales,
    localesLoading,
    getLocales,
    refreshLocales,
  };
};
