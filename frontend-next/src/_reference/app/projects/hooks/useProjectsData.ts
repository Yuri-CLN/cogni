'use client';

import { useMemo } from 'react';
import { getProjectsPageFn, type IProjectsPageResponse } from '@/services/queriesFn/projectsFn';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import type { Project } from '@/types/AppData';
import { useApiInfiniteQuery } from '@/utils/reactQueryUtils';

const DEFAULT_PAGE_SIZE = 25;

export interface UseProjectsDataOptions {
  organizationId?: string | number;
  pageSize?: number;
}

export interface UseProjectsDataReturn {
  projects: Project[];
  isLoading: boolean;
  error: Error | null;
  isFetching: boolean;
}

/**
 * Hook for loading projects data independently of view mode
 * This ensures data is loaded for both table and dashboard views
 */
export function useProjectsData(options: UseProjectsDataOptions = {}): UseProjectsDataReturn {
  const { organizationId, pageSize = DEFAULT_PAGE_SIZE } = options;
  const currentOrganization = useAppSelector(selectCurrentOrganization);

  const {
    data: projectsPageData,
    isLoading: loading,
    error: queryError,
    isFetching,
  } = useApiInfiniteQuery<IProjectsPageResponse, Error, number>({
    queryKey: ['projects-table', organizationId || currentOrganization?.id, pageSize],
    queryFn: ({ pageParam = 1 }) => {
      const orgId = organizationId || currentOrganization?.id;
      if (!orgId) {
        throw new Error('Organization ID is required');
      }
      return getProjectsPageFn({
        pageParam: pageParam,
        organization_id: orgId.toString(),
        per_page: pageSize,
      });
    },
    enabled: !!(organizationId || currentOrganization?.id),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.nextPage;
      return nextPage !== undefined && nextPage !== null ? nextPage : undefined;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: true, // Always refetch on mount to ensure fresh data
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  // Flatten all pages into a single array
  // Filter out invalid records (without valid id) to prevent rendering issues
  const allProjects = useMemo((): Project[] => {
    // Don't process data if it's still loading or fetching for the first time
    if (loading && !projectsPageData) {
      return [];
    }

    if (!projectsPageData || !('pages' in projectsPageData)) return [];

    const pages = (projectsPageData as { pages: IProjectsPageResponse[] }).pages;

    // Safety check: ensure pages array is valid
    if (!Array.isArray(pages) || pages.length === 0) {
      return [];
    }

    const allProjectsData = pages.flatMap((page: IProjectsPageResponse) => {
      // Safety check: ensure page has projects array
      if (!page || !page.projects || !Array.isArray(page.projects)) {
        return [];
      }
      return page.projects;
    });

    // Filter out records without valid id
    return allProjectsData.filter((project) => {
      if (!project || typeof project !== 'object') {
        return false;
      }

      const hasValidId =
        project.id !== undefined &&
        project.id !== null &&
        (typeof project.id === 'string' || typeof project.id === 'number') &&
        String(project.id).trim() !== '';

      return hasValidId;
    });
  }, [projectsPageData, loading]);

  return {
    projects: allProjects,
    isLoading: loading,
    error: queryError || null,
    isFetching,
  };
}
