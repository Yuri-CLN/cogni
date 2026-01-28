/**
 * React Query hooks for CogDebrief documents
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getProjectDocuments, uploadDocument } from '@/services/projects/projectsService';
import type { Document } from '@/types/projects';

/**
 * Query key factory for documents
 */
export const documentKeys = {
  all: ['cogdebrief-documents'] as const,
  lists: () => [...documentKeys.all, 'list'] as const,
  list: (projectId: string) => [...documentKeys.lists(), projectId] as const,
};

/**
 * Get documents for project query
 */
export function useDocuments(projectId: string | null | undefined) {
  return useQuery({
    queryKey: documentKeys.list(projectId || ''),
    queryFn: () => getProjectDocuments(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  });
}

/**
 * Upload document mutation
 */
export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      file,
      docType,
    }: {
      projectId: string;
      file: File;
      docType?: 'concept' | 'support';
    }) => uploadDocument(projectId, file, docType),
    onSuccess: (_, variables) => {
      // Invalidate documents list for the project
      queryClient.invalidateQueries({
        queryKey: documentKeys.list(variables.projectId),
      });
    },
  });
}
