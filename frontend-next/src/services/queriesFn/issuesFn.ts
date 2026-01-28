import { API_CONFIG, API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';
import type { Issue } from '@/types/AppData';

interface GetRecordIssuesParams {
  recordUuid: string;
  page: number;
  perPage: number;
}

export const getRecordIssuesFn = async ({
  recordUuid,
  page = 1,
  perPage = 500,
}: GetRecordIssuesParams): Promise<Issue[]> => {
  const baseUrl = API_CONFIG.ATHENA_URL.replace(/\/app\/my-assignments\/?$/, '');
  const endpoint = `${baseUrl}${API_ENDPOINTS.ATHENA_RECORDS}/${recordUuid}/issues`;

  const response = await api.get<Issue[]>(endpoint, {
    auth_fallback: 'true',
    page,
    per_page: perPage,
  });

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch record issues: ${response.message || response.status}`);
  }

  return response.data;
};

interface UpdateIssueStatusPayload {
  status: 'resolved' | 'reopened' | 'closed';
}

export const updateIssueStatusFn = async (
  uuid: string,
  payload: UpdateIssueStatusPayload,
): Promise<Issue> => {
  try {
    const baseUrl = API_CONFIG.ATHENA_URL.replace(/\/app\/my-assignments\/?$/, '');
    const endpoint = `${baseUrl}${API_ENDPOINTS.ATHENA_ISSUES}/${uuid}/status`;

    const response = await api.put<Issue>(
      endpoint,
      { status: payload.status },
      { auth_fallback: 'true' },
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to update issue status');
    }

    return response.data;
  } catch (error) {
    console.error('Error in updateIssueStatusFn:', error);
    throw new Error(error instanceof Error ? error.message : String(error));
  }
};
