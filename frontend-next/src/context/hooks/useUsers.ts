import { useCallback } from 'react';
import { logCacheAction } from '@/context/utils';
import { api } from '@/lib/api';
import type { AppData, User, UsersCache } from '@/types/AppData';

const USERS_CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Simple loading state to prevent multiple simultaneous requests
let isLoadingUsers = false;

export const useUsers = (
  data: AppData,
  setData: (data: AppData) => void,
  currentOrganizationId: string | null = null,
) => {
  const getUsers = useCallback(async (): Promise<User[]> => {
    try {
      // Check legacy cache
      const usersCache = data.usersCache;
      const now = Date.now();

      const cacheIsValid =
        usersCache &&
        now - usersCache.timestamp < USERS_CACHE_DURATION &&
        usersCache.organizationId === currentOrganizationId;

      if (cacheIsValid) {
        logCacheAction('hit', 'users', 'Using cached users data');
        return usersCache.users;
      }

      // Prevent multiple simultaneous requests
      if (isLoadingUsers) {
        logCacheAction('hit', 'users', 'Already loading users, waiting...');
        await new Promise((resolve) => setTimeout(resolve, 100));
        const updatedCache = data.usersCache;
        if (updatedCache && updatedCache.users) {
          return updatedCache.users;
        }
      }

      isLoadingUsers = true;
      logCacheAction('miss', 'users', 'Fetching fresh users data');

      const { API_ENDPOINTS, ENABLE_HERMES_API } = await import('@/config/api');

      // CogDebrief can run without Hermes API. Avoid making network requests to missing endpoints.
      if (!ENABLE_HERMES_API) {
        logCacheAction('hit', 'users_disabled', 'Hermes API disabled; returning empty users list');
        isLoadingUsers = false;
        return [];
      }

      // Build API URL with organization_id parameter if available
      let apiUrl = API_ENDPOINTS.USERS;
      if (currentOrganizationId) {
        apiUrl += `?organization_id=${currentOrganizationId}`;
      }

      const response = await api.get<{ users: User[]; total_count?: number }>(apiUrl);

      if (response.success && response.data) {
        const users = response.data.users || [];

        // Update legacy cache for backward compatibility
        const updatedData: AppData = {
          ...data,
          usersCache: {
            users,
            timestamp: now,
            organizationId: currentOrganizationId,
          } as UsersCache,
        };

        // Save to localStorage
        const { writeDataToStorage } = await import('@/services/mock/localStorage');
        writeDataToStorage(updatedData);
        setData(updatedData);
        logCacheAction('set', 'users', `Cached ${users.length} users`);

        isLoadingUsers = false;
        return users;
      }

      throw new Error(`Failed to fetch users: ${response.message || 'Unknown error'}`);
    } catch {
      isLoadingUsers = false;

      // Return cached data if available, even if expired
      if (data.usersCache?.users && data.usersCache.users.length > 0) {
        logCacheAction('hit', 'users_expired', 'Using expired cache due to error');
        return data.usersCache.users;
      }

      return [];
    }
  }, [data, setData, currentOrganizationId]);

  const clearUsersCache = useCallback(async () => {
    const updatedData: AppData = {
      ...data,
      usersCache: undefined,
    };

    // Save to localStorage
    const { writeDataToStorage } = await import('@/services/mock/localStorage');
    writeDataToStorage(updatedData);
    setData(updatedData);

    logCacheAction('clear', 'users', 'Users cache cleared');
  }, [data, setData]);

  const getUserById = useCallback(
    (userId: number): User | undefined => {
      return data.usersCache?.users?.find((user: User) => user.id === userId);
    },
    [data.usersCache],
  );

  const getUsersFromCache = useCallback((): User[] => {
    return data.usersCache?.users || [];
  }, [data.usersCache]);

  return {
    getUsers,
    clearUsersCache,
    getUserById,
    getUsersFromCache,
    users: data.usersCache?.users || [],
  };
};
