import type { IProjectRequest } from '@/app/review-bids/_types';
import { API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';

export interface IBidData {
  id: number;
  subject: string;
  status: string;
  custom_status?: string;
  updated_at: string;
  created_at: string;
  parameters?: {
    pricing?: Array<{
      breakdown: {
        totalPrice: number;
      };
    }>;
  };
}

export interface IProjectRequestsResponse {
  project_requests: IProjectRequest[];
  total_pages?: number;
  page?: number;
  total_count?: number;
  per_page?: number;
}

export interface IProjectRequestsPageResponse {
  project_requests: IProjectRequest[];
  total_pages?: number;
  page?: number;
  total_count?: number;
  nextPage?: number;
}

export const getClientBidsFn = async (
  organizationId: string,
  perPage: number = 50,
): Promise<IBidData[]> => {
  const urlParams: Record<string, string | number> = {
    organization_id: organizationId,
    per_page: perPage,
  };

  const response = await api.get<IProjectRequestsResponse>(
    API_ENDPOINTS.PROJECT_REQUESTS,
    urlParams,
  );

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch bids: ${response.message || response.status}`);
  }

  const list = response.data.project_requests || [];
  return list
    .filter((x): x is IProjectRequest & { id: number } => typeof x.id === 'number')
    .map(
      (x): IBidData => ({
        id: x.id,
        subject: x.subject,
        status: x.status,
        custom_status: x.custom_status,
        updated_at: x.updated_at,
        created_at: x.created_at,
        parameters: x.parameters,
      }),
    );
};

export const getProjectRequestsPageFn = async ({
  pageParam = 1,
  organization_id,
  per_page = 10,
}: {
  pageParam?: number;
  organization_id?: string;
  per_page?: number;
}): Promise<IProjectRequestsPageResponse> => {
  const urlParams: Record<string, string | number> = {
    page: pageParam,
    per_page,
  };

  if (organization_id) {
    urlParams.organization_id = organization_id;
  }

  const response = await api.get<IProjectRequestsResponse>(
    API_ENDPOINTS.PROJECT_REQUESTS,
    urlParams,
  );

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch project requests: ${response.message || response.status}`);
  }

  const data = response.data;
  const currentPage = data.page || pageParam;
  const totalPages = data.total_pages;
  const requestsCount = data.project_requests?.length || 0;

  // Calculate nextPage - if we got a full page, always try to load next page
  // This handles cases where API returns incorrect total_pages or total_count
  let nextPage: number | undefined;

  // If we got a full page of results (requestsCount >= per_page), assume there might be more
  // This is more reliable than trusting total_pages, which might be incorrect
  if (requestsCount >= per_page) {
    nextPage = currentPage + 1;
  } else {
    // If we got less than per_page, we're definitely on the last page
    nextPage = undefined;
  }

  return {
    project_requests: data.project_requests || [],
    total_pages: totalPages,
    page: currentPage,
    total_count: data.total_count,
    nextPage,
  };
};
