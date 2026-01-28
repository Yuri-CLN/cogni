/**
 * React Query hooks for CogDebrief projects
 */

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getProjects,
  getProjectsPage,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  uploadProjectScale,
  type CogDebriefProjectsPageResponse,
} from '@/services/projects/projectsService';
import type {
  Project,
  CreateProjectInput,
  Scale,
} from '@/types/projects';

/**
 * Query key factory for CogDebrief projects
 */
export const cogdebriefProjectKeys = {
  all: ['cogdebrief-projects'] as const,
  lists: () => [...cogdebriefProjectKeys.all, 'list'] as const,
  list: (filters?: Record<string, unknown>) =>
    [...cogdebriefProjectKeys.lists(), filters] as const,
  pages: () => [...cogdebriefProjectKeys.all, 'page'] as const,
  page: (perPage: number) => [...cogdebriefProjectKeys.pages(), perPage] as const,
  details: () => [...cogdebriefProjectKeys.all, 'detail'] as const,
  detail: (id: string) => [...cogdebriefProjectKeys.details(), id] as const,
};

/**
 * Get all projects query
 */
export function useProjects() {
  return useQuery({
    queryKey: cogdebriefProjectKeys.lists(),
    queryFn: getProjects,
    staleTime: 30_000, // 30 seconds
  });
}

/**
 * Get projects page (infinite) query
 */
export function useProjectsPage(perPage: number) {
  return useInfiniteQuery<CogDebriefProjectsPageResponse, Error, CogDebriefProjectsPageResponse, ReturnType<typeof cogdebriefProjectKeys.page>, number>(
    {
      queryKey: cogdebriefProjectKeys.page(perPage),
      queryFn: ({ pageParam = 1 }) => getProjectsPage({ page: pageParam, perPage }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) => {
        return lastPage.nextPage ?? undefined;
      },
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  );
}

/**
 * Get project by ID query
 */
export function useProject(projectId: string | null | undefined) {
  return useQuery({
    queryKey: cogdebriefProjectKeys.detail(projectId || ''),
    queryFn: () => getProject(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  });
}

/**
 * Create project mutation
 */
export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProjectInput) => createProject(data),
    onSuccess: () => {
      // Invalidate all projects queries (lists + paged grids) to refetch
      queryClient.invalidateQueries({ queryKey: cogdebriefProjectKeys.all });
    },
  });
}

/**
 * Update project mutation
 */
export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: Partial<Project> }) =>
      updateProject(projectId, data),
    onSuccess: (data) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: cogdebriefProjectKeys.all });
      queryClient.invalidateQueries({ queryKey: cogdebriefProjectKeys.detail(data.id) });
    },
  });
}

/**
 * Delete project mutation
 */
export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => deleteProject(projectId),
    onSuccess: () => {
      // Invalidate all projects queries (lists + paged grids)
      queryClient.invalidateQueries({ queryKey: cogdebriefProjectKeys.all });
    },
  });
}

/**
 * Upload project scale mutation
 */
export function useUploadProjectScale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, scale }: { projectId: string; scale: Scale }) =>
      uploadProjectScale(projectId, scale),
    onSuccess: (_, variables) => {
      // Invalidate project detail to refetch with updated scale
      queryClient.invalidateQueries({ queryKey: cogdebriefProjectKeys.detail(variables.projectId) });
    },
  });
}
