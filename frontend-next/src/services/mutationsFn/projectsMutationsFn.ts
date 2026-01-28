import { API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';

export interface UpdateProjectStatusParams {
  projectId: string;
  customStatusId: number;
}

export const updateProjectStatusFn = async ({
  projectId,
  customStatusId,
}: UpdateProjectStatusParams): Promise<void> => {
  const formData = new FormData();
  formData.append('custom_status_id', customStatusId.toString());

  const response = await api.put<void>(`${API_ENDPOINTS.PROJECTS}/${projectId}`, formData);

  if (!response.success) {
    throw new Error(
      `Failed to update project status: ${response.message || `Status ${response.status}`}`,
    );
  }
};
