import { API_CONFIG, API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';
import type { IssueComment } from '@/types/AppData';

export interface CreateCommentPayload {
  uuid: string; // UUID Issue or Task
  type: 'Issue' | 'Task';
  body: string;
}

export const createCommentFn = async (payload: CreateCommentPayload) => {
  try {
    const baseUrl = API_CONFIG.ATHENA_URL.replace(/\/app\/my-assignments\/?$/, '');
    const endpoint = `${baseUrl}${API_ENDPOINTS.ATHENA_COMMENTS}`;

    const response = await api.post<IssueComment>(endpoint, payload, { auth_fallback: 'true' });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to create comment');
    }

    return response.data;
  } catch (error) {
    console.error('Error in createCommentFn:', error);
    throw new Error(error instanceof Error ? error.message : String(error));
  }
};
