import { API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';

export interface IClientProjectData {
  id: number;
  title: string;
  subject?: string;
  status: string;
  custom_status?: string;
  custom_status_id?: number | string;
  target_languages?: string[];
  target_date?: string;
  priority?: string;
  source_locale?: string;
  organization_id?: number;
  updated_at: string;
  created_at: string;
  parameters?: {
    files_to_translate?: Array<{
      word_count?: number;
    }>;
  };
}

export interface IClientProjectsResponse {
  projects: IClientProjectData[];
  total_pages?: number;
  page?: number;
  total_count?: number;
  per_page?: number;
}

export interface IClientProjectsPageResponse {
  projects: IClientProjectData[];
  total_pages?: number;
  page?: number;
  total_count?: number;
  nextPage?: number;
}

export const getClientProjectsFn = async (
  organizationId?: string | number,
  perPage: number = 50,
): Promise<IClientProjectData[]> => {
  const urlParams: Record<string, string | number> = {
    per_page: Math.min(perPage, 100),
  };

  if (organizationId !== undefined && organizationId !== null) {
    const orgId = typeof organizationId === 'string' ? Number(organizationId) : organizationId;
    if (!isNaN(orgId) && orgId > 0) {
      urlParams.organization_id = orgId;
    }
  }

  const response = await api.get<IClientProjectsResponse>(API_ENDPOINTS.CLIENT_PROJECTS, urlParams);

  if (!response.success || !response.data) {
    const errorMessage =
      response.status === 422
        ? `Invalid request parameters. Please check organization ID and per_page value (max 100).`
        : `Failed to fetch client projects: ${response.message || response.status}`;
    throw new Error(errorMessage);
  }

  return response.data.projects || [];
};

export const getClientProjectsPageFn = async ({
  pageParam = 1,
  organization_id,
  per_page = 25,
}: {
  pageParam?: number;
  organization_id?: string;
  per_page?: number;
}): Promise<IClientProjectsPageResponse> => {
  const urlParams: Record<string, string | number> = {
    page: pageParam,
    per_page,
  };

  if (organization_id) {
    urlParams.organization_id = organization_id;
  }

  const response = await api.get<IClientProjectsResponse>(API_ENDPOINTS.CLIENT_PROJECTS, urlParams);

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch client projects: ${response.message || response.status}`);
  }

  const data = response.data;
  const currentPage = data.page || pageParam;
  const totalPages = data.total_pages;
  const projectsCount = data.projects?.length || 0;

  // Calculate nextPage - if we got a full page, always try to load next page
  // This handles cases where API returns incorrect total_pages or total_count
  let nextPage: number | undefined;

  // If we got a full page of results (projectsCount >= per_page), assume there might be more
  // This is more reliable than trusting total_pages, which might be incorrect
  if (projectsCount >= per_page) {
    nextPage = currentPage + 1;
  } else {
    // If we got less than per_page, we're definitely on the last page
    nextPage = undefined;
  }

  return {
    projects: data.projects || [],
    total_pages: totalPages,
    page: currentPage,
    total_count: data.total_count,
    nextPage,
  };
};
