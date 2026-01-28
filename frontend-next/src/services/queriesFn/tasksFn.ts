import { API_CONFIG, API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';

export interface TaskRaw {
  uuid: number;
  record_uuid: string;
}

export const getTaskByTicketFn = async (assignmentId: string): Promise<TaskRaw> => {
  const baseUrl = API_CONFIG.ATHENA_URL.replace(/\/app\/my-assignments\/?$/, '');
  const endpoint = `${baseUrl}${API_ENDPOINTS.ATHENA_TASKS}/by_ticket/${assignmentId}`;

  const response = await api.get<TaskRaw>(endpoint, {
    auth_fallback: 'true',
  });

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch task by ticket: ${response.message || response.status}`);
  }

  return response.data;
};
