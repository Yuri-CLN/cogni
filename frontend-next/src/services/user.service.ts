import { logCacheAction } from '@/context/utils/cacheUtils';
import { api } from '@/lib/api';
import { MOCK_ORGANIZATIONS } from '@/services/mock/data/organizations';
import { getMockUserByRole } from '@/services/mock/data/users';
import type { AthenaUser, User } from '@/types/AppData';

const USERS_CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export interface UserListResponse {
  users: User[];
  total_count: number;
}

function mapAthenaUserToUser(athena: AthenaUser): User {
  // Parse user_fields.details and user_fields.permissions as JSON
  let parsedDetails: Record<string, unknown> = {};
  let parsedPermissions: Record<string, unknown> = {};

  if (athena.user_fields?.details) {
    try {
      parsedDetails =
        typeof athena.user_fields.details === 'string'
          ? (JSON.parse(athena.user_fields.details) as Record<string, unknown>)
          : athena.user_fields.details;
    } catch (error) {
      console.warn('Failed to parse user_fields.details as JSON:', error);
      parsedDetails = {};
    }
  }

  if (athena.user_fields?.permissions) {
    try {
      parsedPermissions =
        typeof athena.user_fields.permissions === 'string'
          ? (JSON.parse(athena.user_fields.permissions) as Record<string, unknown>)
          : athena.user_fields.permissions;
    } catch (error) {
      console.warn('Failed to parse user_fields.permissions as JSON:', error);
      parsedPermissions = {};
    }
  }

  return {
    ...athena,
    id: athena.uuid,
    photo_url: '',
    role: athena.account.role.name,
    roles: [athena.account.role.name],
    access_to_athena: athena.account.access.modules.pm,
    athena_first_login_at: athena.account.created_at,
    athena_last_login_at: athena.account.updated_at,
    languages: ['en'],
    // Add parsed user_fields
    user_fields: {
      ...athena.user_fields,
      details: parsedDetails,
      permissions: parsedPermissions,
    },
  };
}

export async function fetchUsers(organizationId?: string): Promise<UserListResponse> {
  try {
    // Check cache first
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData = readDataFromStorage();
    const usersCache = currentData.usersCache;

    if (usersCache && Date.now() - usersCache.timestamp < USERS_CACHE_DURATION) {
      logCacheAction('hit', 'users', 'Using cached users data');
      return {
        users: usersCache.users,
        total_count: usersCache.users.length,
      };
    }

    logCacheAction('miss', 'users', 'Fetching fresh users data');

    const { API_ENDPOINTS } = await import('@/config/api');

    // Build API URL with organization_id parameter if available
    let apiUrl = API_ENDPOINTS.USERS;
    if (organizationId) {
      apiUrl += `?organization_id=${organizationId}`;
    }

    const response = await api.get<{ users: User[] }>(apiUrl);

    if (response.success && response.data) {
      const users = response.data.users || [];

      // Update cache
      const updatedData = {
        ...currentData,
        usersCache: {
          users,
          timestamp: Date.now(),
          organizationId: organizationId || null,
        },
      };

      // Save to localStorage
      writeDataToStorage(updatedData);
      logCacheAction('set', 'users', `Cached ${users.length} users`);

      return {
        users,
        total_count: users.length,
      };
    }

    throw new Error('Failed to fetch users');
  } catch (error) {
    console.error('Error fetching users:', error);

    // Return cached data if available, even if expired
    const { readDataFromStorage } = await import('@/services/mock/localStorage');
    const currentData = readDataFromStorage();
    if (currentData.usersCache?.users) {
      logCacheAction('hit', 'users_expired', 'Using expired cache due to error');
      return {
        users: currentData.usersCache.users,
        total_count: currentData.usersCache.users.length,
      };
    }

    return {
      users: [],
      total_count: 0,
    };
  }
}

export async function updateUser(userId: number, userData: Partial<User>): Promise<User> {
  try {
    const { API_ENDPOINTS } = await import('@/config/api');
    const response = await api.put<User>(`${API_ENDPOINTS.USERS}/${userId}`, userData);

    console.log('[updateUser] API response:', response);

    if (response.success && response.data) {
      // The API returns the user object directly (UserResponse), not wrapped in {user: ...}
      const updatedUser = response.data;

      console.log('[updateUser] Updated user:', updatedUser);

      // Update cache
      await updateUserInCache(updatedUser);

      return updatedUser;
    }

    throw new Error('Failed to update user');
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

export async function updateUserAvatar(userId: number, avatarFile: File): Promise<User> {
  try {
    const { API_ENDPOINTS } = await import('@/config/api');

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('avatar_file', avatarFile);

    // Use fetch directly for FormData (like attachments service)
    const { API_CONFIG } = await import('@/config/api');
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.USERS}/${userId}/avatar`, {
      method: 'PUT',
      body: formData,
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const result = (await response.json()) as User;
    // The API returns the user object directly (UserResponse), not wrapped in {user: ...}
    const updatedUser = result;

    console.log('[updateUserAvatar] Result from API:', result);
    console.log('[updateUserAvatar] Updated user:', updatedUser);

    // Update cache
    await updateUserInCache(updatedUser);

    return updatedUser;
  } catch (error) {
    console.error('Error updating user avatar:', error);
    throw error;
  }
}

export async function createUser(userData: Omit<User, 'id'>): Promise<User> {
  try {
    const { API_ENDPOINTS } = await import('@/config/api');
    const response = await api.post<User>(API_ENDPOINTS.USERS, userData);

    console.log('[createUser] API response:', response);

    if (response.success && response.data) {
      // The API returns the user object directly (UserResponse), not wrapped in {user: ...}
      const newUser = response.data;

      console.log('[createUser] New user:', newUser);

      // Add to cache
      await addUserToCache(newUser);

      return newUser;
    }

    throw new Error('Failed to create user');
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

export async function deleteUser(userId: number): Promise<void> {
  try {
    const { API_ENDPOINTS } = await import('@/config/api');
    const response = await api.delete(`${API_ENDPOINTS.USERS}/${userId}`);

    if (response.success) {
      // Remove from cache
      await removeUserFromCache(userId);
    } else {
      throw new Error('Failed to delete user');
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

export async function updateUserInCache(updatedUser: User): Promise<void> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData = readDataFromStorage();

    if (currentData.usersCache) {
      const updatedUsers = currentData.usersCache.users.map((user) => {
        if (user.id === updatedUser.id) {
          return {
            ...user,
            ...updatedUser,
            created_at: updatedUser.created_at ?? user.created_at,
            athena_last_login_at: updatedUser.athena_last_login_at ?? user.athena_last_login_at,
          };
        }
        return user;
      });

      const updatedData = {
        ...currentData,
        usersCache: {
          users: updatedUsers,
          timestamp: Date.now(),
        },
      };

      writeDataToStorage(updatedData);
      logCacheAction('set', 'users', `Updated user ${updatedUser.id}`);
    }
  } catch (error) {
    console.error('Error updating user in cache:', error);
  }
}

export async function addUserToCache(newUser: User): Promise<void> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData = readDataFromStorage();

    if (currentData.usersCache) {
      const updatedUsers = [
        {
          ...newUser,
          created_at: newUser.created_at ?? new Date().toISOString(),
        },
        ...currentData.usersCache.users.filter((user) => user.id !== newUser.id),
      ];

      const updatedData = {
        ...currentData,
        usersCache: {
          users: updatedUsers,
          timestamp: Date.now(),
          organizationId: currentData.usersCache?.organizationId || null,
        },
      };

      writeDataToStorage(updatedData);
      logCacheAction('set', 'users', `Added user ${newUser.id}`);
    }
  } catch (error) {
    console.error('Error adding user to cache:', error);
  }
}

export async function removeUserFromCache(userId: number): Promise<void> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData = readDataFromStorage();

    if (currentData.usersCache) {
      const updatedUsers = currentData.usersCache.users.filter((user) => user.id !== userId);

      const updatedData = {
        ...currentData,
        usersCache: {
          users: updatedUsers,
          timestamp: Date.now(),
          organizationId: currentData.usersCache?.organizationId || null,
        },
      };

      writeDataToStorage(updatedData);
      logCacheAction('set', 'users', `Removed user ${userId}`);
    }
  } catch (error) {
    console.error('Error removing user from cache:', error);
  }
}

export async function clearUsersCache(): Promise<void> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData = readDataFromStorage();

    const updatedData = {
      ...currentData,
      usersCache: undefined,
    };

    writeDataToStorage(updatedData);
    logCacheAction('clear', 'users', 'Users cache cleared');
  } catch (error) {
    console.error('Error clearing users cache:', error);
  }
}

export async function fetchCurrentUser(organizationID?: string): Promise<User | null> {
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
    const env = process.env.NEXT_PUBLIC_ZENDESK_ENVIRONMENT || 'staging';
    const mockOrgs = MOCK_ORGANIZATIONS[env];
    const orgId = organizationID || mockOrgs[0]?.uuid;

    return getMockUserByRole(orgId);
  }

  try {
    const { API_ENDPOINTS } = await import('@/config/api');

    const params = new URLSearchParams({
      auth_fallback: 'true',
    });

    if (organizationID) {
      params.append('organization_uuid', organizationID);
    }

    const athenaResponse = await api.get<AthenaUser>(
      `${API_ENDPOINTS.ATHENA_USER}?${params.toString()}`,
    );

    const athenaUser = athenaResponse.data;

    if (!athenaUser) {
      return null;
    }

    const user = mapAthenaUserToUser(athenaUser);
    return user;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
}
