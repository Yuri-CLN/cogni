import { API_CONFIG } from '@/config/api';
import { api } from '@/lib/api';

interface ZendeskResponse {
  token: string;
  zendesk_domain: string;
}

export async function login(data: { email: string; password: string }) {
  const response = await api.post('api/auth/login', { user: data });
  if (!response.success) throw new Error(response.message || 'Login failed');
}

export async function zendeskSessions(): Promise<ZendeskResponse> {
  // Use ATHENA_URL because the zendesk session endpoint is served by Athena, not by subproject APIs.
  // Also strip "/app/my-assignments" suffix if ATHENA_URL is configured with it (mirrors other query fns).
  const baseUrl = API_CONFIG.ATHENA_URL.replace(/\/app\/my-assignments\/?$/, '');
  const endpoint = `${baseUrl}/api/auth/zendesk_sessions`;

  const response = await api.post<ZendeskResponse>(endpoint, {}, { auth_fallback: 'true' });
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create zendesk session');
  }
  return response.data;
}
