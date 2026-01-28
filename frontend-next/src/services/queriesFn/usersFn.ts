import { API_CONFIG, API_ENDPOINTS, ENABLE_HERMES_API } from '@/config/api';
import { api } from '@/lib/api';
import type { User } from '@/types/AppData';

export interface IUsersListResponse {
  users: User[];
  total_count: number;
}

export const getUsersFn = async (organizationId?: string): Promise<IUsersListResponse> => {
  if (!ENABLE_HERMES_API) {
    return { users: [], total_count: 0 };
  }

  let apiUrl = API_ENDPOINTS.USERS;
  const url = new URL(apiUrl, API_CONFIG.BASE_URL);

  if (organizationId) {
    url.searchParams.set('organization_id', organizationId);
  }

  apiUrl = url.pathname + url.search;

  console.log('[getUsersFn] Requesting:', { apiUrl, organizationId });

  const response = await api.get<{ users: User[]; total_count?: number }>(apiUrl);

  console.log('[getUsersFn] Response:', {
    success: response.success,
    status: response.status,
    hasData: !!response.data,
    usersCount: response.data?.users?.length,
    totalCount: response.data?.total_count,
    users: response.data?.users,
  });

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch users: ${response.message || 'Unknown error'}`);
  }

  const users = response.data.users || [];
  const total_count = response.data.total_count ?? users.length;

  console.log('[getUsersFn] Returning:', {
    usersCount: users.length,
    totalCount: total_count,
    users: users,
  });

  return {
    users,
    total_count,
  };
};
