/**
 * React Query hooks for CogDebrief interview guides
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getProjectGuides, createGuide } from '@/services/projects/projectsService';
import type { InterviewGuide } from '@/types/projects';

/**
 * Query key factory for guides
 */
export const guideKeys = {
  all: ['cogdebrief-guides'] as const,
  lists: () => [...guideKeys.all, 'list'] as const,
  list: (projectId: string) => [...guideKeys.lists(), projectId] as const,
};

/**
 * Get guides for project query
 */
export function useProjectGuides(projectId: string | null | undefined) {
  return useQuery({
    queryKey: guideKeys.list(projectId || ''),
    queryFn: () => getProjectGuides(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  });
}

/**
 * Create guide mutation
 */
export function useCreateGuide() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: {
        surveyJson: Record<string, unknown>;
        interviewerNotes?: Record<string, string>;
      };
    }) => createGuide(projectId, data),
    onSuccess: (_, variables) => {
      // Invalidate guides list for the project
      queryClient.invalidateQueries({
        queryKey: guideKeys.list(variables.projectId),
      });
    },
  });
}
