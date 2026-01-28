import { API_ENDPOINTS } from '@/config/api';
import api from '@/lib/api';

export interface ClientProjectsParams {
  page?: number;
  per_page?: number;
  organization_id?: number;
}

export interface ProjectListResponse {
  projects: Array<{
    id: number;
    title: string;
    target_languages: string[];
    parameters?: Record<string, unknown>;
    custom_status?: string;
    target_date?: string;
    priority?: string;
    source_locale?: string;
    organization_id?: number;
    created_at: string;
    updated_at: string;
    status: string;
    custom_status_id?: unknown;
  }>;
  total_count: number;
  total_pages: number;
  page: number;
}

/**
 * Fetch client projects for the current user's organization
 */
export async function fetchClientProjects(
  params: ClientProjectsParams = {},
): Promise<ProjectListResponse> {
  try {
    const queryParams: Record<string, string | number | boolean> = {
      page: params.page || 1,
      per_page: params.per_page || 25,
    };

    // Add organization_id if provided
    if (params.organization_id) {
      queryParams.organization_id = params.organization_id;
    }

    const response = await api.get<ProjectListResponse>(API_ENDPOINTS.CLIENT_PROJECTS, queryParams);

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error('Failed to fetch client projects');
  } catch (error) {
    console.error('Error fetching client projects:', error);
    throw error;
  }
}

/**
 * Fetch a single client project by ID
 */
export async function fetchClientProject(
  projectId: string,
  organizationId?: number,
): Promise<ProjectListResponse['projects'][0]> {
  try {
    const queryParams: Record<string, string | number | boolean> = {};

    // Add organization_id if provided
    if (organizationId) {
      queryParams.organization_id = organizationId;
    }

    const response = await api.get<ProjectListResponse['projects'][0]>(
      `${API_ENDPOINTS.CLIENT_PROJECTS}/${projectId}`,
      queryParams,
    );

    if (response.success && response.data) {
      return response.data;
    }

    throw new Error('Failed to fetch client project');
  } catch (error) {
    console.error('Error fetching client project:', error);
    throw error;
  }
}
