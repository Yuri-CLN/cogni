import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { api } from '@/lib/api';
import type { Assignment, GroupedCommunications } from '@/types/AppData';

export interface IGetAssignmentsParams {
  projectId: string;
  page?: number;
  per_page?: number;
}

export interface IAssignmentsPageResponse {
  assignments: Assignment[];
  total_pages?: number;
  page?: number;
  total_count?: number;
  nextPage?: number;
}

export interface IProjectAssignmentsResponse {
  assignments: Assignment[];
  total_pages?: number;
  page?: number;
  total_count?: number;
  per_page?: number;
  communications?: GroupedCommunications;
}

export const getAssignmentsPageFn = async ({
  projectId,
  pageParam = 1,
  per_page = 10,
}: {
  projectId: string;
  pageParam?: number;
  per_page?: number;
}): Promise<IAssignmentsPageResponse> => {
  const urlParams: Record<string, string | number> = {
    page: pageParam,
    per_page,
  };

  const endpoint = buildApiUrl(API_ENDPOINTS.ASSIGNMENTS, { projectId });
  const response = await api.get<{
    assignments: Assignment[];
    total_pages?: number;
    page?: number;
    total_count?: number;
  }>(endpoint, urlParams);

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch assignments: ${response.message || response.status}`);
  }

  const data = response.data;
  const currentPage = data.page || pageParam;
  const totalPages = data.total_pages;
  const assignmentsCount = data.assignments?.length || 0;

  let nextPage: number | undefined;

  if (assignmentsCount >= per_page) {
    nextPage = currentPage + 1;
  } else {
    nextPage = undefined;
  }

  return {
    assignments: data.assignments || [],
    total_pages: totalPages,
    page: currentPage,
    total_count: data.total_count,
    nextPage,
  };
};

export const getProjectAssignmentsFn = async (
  projectId: string,
  includeAssignmentComments: boolean = true,
): Promise<IProjectAssignmentsResponse> => {
  const urlParams: Record<string, string | number | boolean> = {
    include_assignment_comments: includeAssignmentComments,
  };

  const endpoint = buildApiUrl(API_ENDPOINTS.ASSIGNMENTS, { projectId });
  const response = await api.get<IProjectAssignmentsResponse>(endpoint, urlParams);

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch assignments: ${response.message || response.status}`);
  }

  return response.data;
};

/**
 * Get client project assignments with fallback to regular projects endpoint
 * Tries client-projects endpoint first, falls back to projects if 404/405
 */
export const getClientProjectAssignmentsFn = async (
  projectId: string,
  includeAssignmentComments: boolean = true,
): Promise<IProjectAssignmentsResponse> => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const urlParams: Record<string, string | number | boolean> = {
    include_assignment_comments: includeAssignmentComments,
  };

  try {
    // Try client-projects endpoint first
    const endpoint = buildApiUrl(API_ENDPOINTS.CLIENT_PROJECT_ASSIGNMENTS, { projectId });
    const response = await api.get<IProjectAssignmentsResponse>(endpoint, urlParams);

    if (response.success && response.data) {
      return response.data;
    }

    // If not successful and status is 404/405, try fallback
    if (response.status === 404 || response.status === 405) {
      if (isDevelopment) {
        console.warn(
          `[Client Project] Client-projects assignments endpoint not available (${response.status}), falling back to /projects/:id/assignments`,
        );
      }
      // Fallback to regular projects endpoint
      return getProjectAssignmentsFn(projectId, includeAssignmentComments);
    }

    // Other errors should be thrown
    throw new Error(
      `Failed to fetch client project assignments: ${response.message || response.status}`,
    );
  } catch (error) {
    // If error is 404/405, try fallback
    if (
      error instanceof Error &&
      (error.message.includes('404') || error.message.includes('405'))
    ) {
      if (isDevelopment) {
        console.warn(
          '[Client Project] Client-projects assignments endpoint not available, falling back to /projects/:id/assignments',
        );
      }
      return getProjectAssignmentsFn(projectId, includeAssignmentComments);
    }

    // Re-throw other errors
    throw error;
  }
};
