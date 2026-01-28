import { API_ENDPOINTS, ENABLE_HERMES_API } from '@/config/api';
import { api } from '@/lib/api';
import type { CustomStatus } from '@/types/AppData';

const FORM_TYPE_TO_NAME: Record<string, string> = {
  projects: 'Customer Translation Project',
  assignments: 'Job Assignment',
  milestones: 'Milestone',
  project_requests: 'Project Request Form',
};

export const getCustomStatusesFn = async (
  formType?: 'projects' | 'assignments' | 'milestones' | 'project_requests',
): Promise<CustomStatus[]> => {
  if (!ENABLE_HERMES_API) {
    return [];
  }

  const params = formType ? { form_type: formType } : undefined;
  const response = await api.get<CustomStatus[]>(API_ENDPOINTS.CUSTOM_STATUSES, params);

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch custom statuses: ${response.message || response.status}`);
  }

  const statuses = response.data;

  if (formType) {
    const formName = FORM_TYPE_TO_NAME[formType];
    return statuses.filter((status) => status.forms && status.forms.includes(formName));
  }

  return statuses;
};
