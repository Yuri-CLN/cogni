import { API_CONFIG, API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';
import { MOCK_ORGANIZATIONS } from '@/services/mock/data/organizations';

export interface OrganizationRaw {
  zendesk_id: number;
  uuid: string;
  name: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
}

export const getOrganizationsFn = async (): Promise<OrganizationRaw[]> => {
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
    return (MOCK_ORGANIZATIONS[process.env.NEXT_PUBLIC_ZENDESK_ENVIRONMENT || 'staging'] ||
      []) as unknown as OrganizationRaw[];
  }

  // Remove /app/my-assignments from ATHENA_URL if present, since organizations endpoint is at root
  const baseUrl = API_CONFIG.ATHENA_URL.replace(/\/app\/my-assignments\/?$/, '');
  const fullEndpoint = `${baseUrl}${API_ENDPOINTS.ATHENA_ORGANIZATIONS}`;

  const response = await api.get<OrganizationRaw[]>(fullEndpoint, {
    modules: ['client', 'pm'],
    auth_fallback: 'true',
  });

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch organizations: ${response.message || response.status}`);
  }

  return response.data;
};
