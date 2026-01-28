/**
 * React Query hooks for CogDebrief participants
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getProjectParticipants,
  createParticipant,
  updateParticipant,
  deleteParticipant,
} from '@/services/projects/projectsService';
import type { Participant } from '@/types/projects';

/**
 * Query key factory for participants
 */
export const participantKeys = {
  all: ['cogdebrief-participants'] as const,
  lists: () => [...participantKeys.all, 'list'] as const,
  list: (projectId: string) => [...participantKeys.lists(), projectId] as const,
};

/**
 * Get participants for project query
 */
export function useParticipants(projectId: string | null | undefined) {
  return useQuery({
    queryKey: participantKeys.list(projectId || ''),
    queryFn: () => getProjectParticipants(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  });
}

/**
 * Create participant mutation
 */
export function useCreateParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: { demographics: Record<string, unknown>; status?: string };
    }) => createParticipant(projectId, data),
    onSuccess: (_, variables) => {
      // Invalidate participants list for the project
      queryClient.invalidateQueries({
        queryKey: participantKeys.list(variables.projectId),
      });
    },
  });
}

/**
 * Update participant mutation
 */
export function useUpdateParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      participantId,
      data,
    }: {
      projectId: string;
      participantId: string;
      data: Partial<Participant>;
    }) => updateParticipant(projectId, participantId, data),
    onSuccess: (_, variables) => {
      // Invalidate participants list for the project
      queryClient.invalidateQueries({
        queryKey: participantKeys.list(variables.projectId),
      });
    },
  });
}

/**
 * Delete participant mutation
 */
export function useDeleteParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      participantId,
    }: {
      projectId: string;
      participantId: string;
    }) => deleteParticipant(projectId, participantId),
    onSuccess: (_, variables) => {
      // Invalidate participants list for the project
      queryClient.invalidateQueries({
        queryKey: participantKeys.list(variables.projectId),
      });
    },
  });
}
