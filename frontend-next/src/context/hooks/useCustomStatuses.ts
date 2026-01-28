import { useCallback } from 'react';
import { logCacheAction } from '@/context/utils';
import { api } from '@/lib/api';
import type { AppData, CustomStatus, CustomStatusesCache } from '@/types/AppData';

const CUSTOM_STATUSES_CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Simple loading state to prevent multiple simultaneous requests
let isLoadingCustomStatuses = false;

export const useCustomStatuses = (data: AppData, setData: (data: AppData) => void) => {
  // Map form types to form names in Zendesk
  const FORM_TYPE_TO_NAME: Record<string, string> = {
    projects: 'Customer Translation Project',
    assignments: 'Job Assignment',
    milestones: 'Milestone',
    project_requests: 'Project Request Form',
  };

  const getCustomStatuses = useCallback(
    async (
      formType?: 'projects' | 'assignments' | 'milestones' | 'project_requests',
    ): Promise<CustomStatus[]> => {
      try {
        // Check cache first
        const statusesCache = data.customStatusesCache;
        const now = Date.now();

        if (statusesCache && now - statusesCache.timestamp < CUSTOM_STATUSES_CACHE_DURATION) {
          logCacheAction(
            'hit',
            'custom_statuses',
            `Using cached custom statuses data${formType ? ` (filtering by ${formType})` : ''}`,
          );

          // If form_type filter is provided, filter cached statuses client-side
          if (formType) {
            const formName = FORM_TYPE_TO_NAME[formType];
            const filteredStatuses = statusesCache.statuses.filter(
              (status: CustomStatus) => status.forms && status.forms.includes(formName),
            );
            logCacheAction(
              'hit',
              'custom_statuses',
              `Filtered ${filteredStatuses.length}/${statusesCache.statuses.length} statuses for form type '${formType}'`,
            );
            return filteredStatuses;
          }

          return statusesCache.statuses;
        }

        // Prevent multiple simultaneous requests
        if (isLoadingCustomStatuses) {
          logCacheAction('hit', 'custom_statuses', 'Already loading custom statuses, waiting...');
          // Wait a bit and check cache again
          await new Promise((resolve) => setTimeout(resolve, 100));
          const updatedCache = data.customStatusesCache;
          if (updatedCache && updatedCache.statuses) {
            // Apply filter if needed
            if (formType) {
              const formName = FORM_TYPE_TO_NAME[formType];
              return updatedCache.statuses.filter(
                (status: CustomStatus) => status.forms && status.forms.includes(formName),
              );
            }
            return updatedCache.statuses;
          }
        }

        isLoadingCustomStatuses = true;

        logCacheAction('miss', 'custom_statuses', 'Fetching all custom statuses');

        const { API_ENDPOINTS, ENABLE_HERMES_API } = await import('@/config/api');

        // CogDebrief can run without Hermes API. Avoid requests to missing endpoints.
        if (!ENABLE_HERMES_API) {
          logCacheAction(
            'hit',
            'custom_statuses_disabled',
            'Hermes API disabled; returning empty custom statuses list',
          );
          isLoadingCustomStatuses = false;
          return [];
        }
        const response = await api.get<CustomStatus[]>(API_ENDPOINTS.CUSTOM_STATUSES);

        if (response.data) {
          const statuses = Array.isArray(response.data) ? response.data : [];

          const now = Date.now();
          const updatedData: AppData = {
            ...data,
            customStatusesCache: {
              statuses,
              timestamp: now,
            } as CustomStatusesCache,
          };

          // Save to localStorage
          const { writeDataToStorage } = await import('@/services/mock/localStorage');
          writeDataToStorage(updatedData);
          setData(updatedData);
          logCacheAction('set', 'custom_statuses', `Cached ${statuses.length} custom statuses`);

          isLoadingCustomStatuses = false;

          // Apply filter if needed
          if (formType) {
            const formName = FORM_TYPE_TO_NAME[formType];
            const filteredStatuses = statuses.filter(
              (status: CustomStatus) => status.forms && status.forms.includes(formName),
            );
            logCacheAction(
              'hit',
              'custom_statuses',
              `Filtered ${filteredStatuses.length}/${statuses.length} statuses for form type '${formType}'`,
            );
            return filteredStatuses;
          }

          return statuses;
        }

        throw new Error('Failed to fetch custom statuses');
      } catch (error) {
        console.error('Error fetching custom statuses:', error);
        isLoadingCustomStatuses = false;

        // Return cached data if available
        if (data.customStatusesCache?.statuses) {
          logCacheAction('hit', 'custom_statuses_expired', 'Using expired cache due to error');

          // Apply filter if needed
          if (formType) {
            const formName = FORM_TYPE_TO_NAME[formType];
            return data.customStatusesCache.statuses.filter(
              (status: CustomStatus) => status.forms && status.forms.includes(formName),
            );
          }

          return data.customStatusesCache.statuses;
        }

        return [];
      }
    },
    [data, setData],
  );

  const clearCustomStatusesCache = useCallback(async () => {
    const updatedData = {
      ...data,
      customStatusesCache: undefined,
    };

    // Save to localStorage
    const { writeDataToStorage } = await import('@/services/mock/localStorage');
    writeDataToStorage(updatedData);
    setData(updatedData);
    logCacheAction('clear', 'custom_statuses', 'Custom statuses cache cleared');
  }, [data, setData]);

  const getCustomStatusById = useCallback(
    (statusId: number): CustomStatus | undefined => {
      return data.customStatusesCache?.statuses?.find(
        (status: CustomStatus) => status.id === statusId,
      );
    },
    [data.customStatusesCache],
  );

  const getCustomStatusByName = useCallback(
    (statusName: string): CustomStatus | undefined => {
      return data.customStatusesCache?.statuses?.find(
        (status: CustomStatus) => status.name === statusName || status.agent_label === statusName,
      );
    },
    [data.customStatusesCache],
  );

  const getCustomStatusesFromCache = useCallback((): CustomStatus[] => {
    return data.customStatusesCache?.statuses || [];
  }, [data.customStatusesCache]);

  return {
    getCustomStatuses,
    clearCustomStatusesCache,
    getCustomStatusById,
    getCustomStatusByName,
    getCustomStatusesFromCache,
    customStatuses: data.customStatusesCache?.statuses || [],
  };
};
