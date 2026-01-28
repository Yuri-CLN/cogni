import { useCallback, useState } from 'react';
import { api } from '@/lib/api';
import type { AppData, Assignment } from '@/types/AppData';

interface UseAssignmentsOptions {
  data: AppData;
}

export const useAssignments = ({ data }: UseAssignmentsOptions) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getProjectAssignments = useCallback(
    async (projectId: string): Promise<Assignment[]> => {
      try {
        setLoading(true);
        setError(null);

        // Check if we have cached assignments for this project
        const cachedAssignments = data.assignmentsCache?.assignments[projectId];
        if (cachedAssignments) {
          return cachedAssignments.response.assignments;
        }

        const response = await api.get<{ assignments: Assignment[] }>(
          `/hermes/api/v1/projects/${projectId}/assignments`,
        );

        if (response.success && response.data) {
          return response.data.assignments;
        }

        return [];
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch assignments';
        setError(errorMessage);
        console.error('Error fetching assignments:', err);
        return [];
      } finally {
        setLoading(false);
      }
    },
    [data.assignmentsCache],
  );

  const refreshProjectAssignments = useCallback(
    async (projectId: string): Promise<void> => {
      // Clear cache for this project to force refresh
      const { readDataFromStorage, writeDataToStorage } = await import(
        '@/services/mock/localStorage'
      );
      const currentData: AppData = readDataFromStorage();

      if (currentData.assignmentsCache?.assignments[projectId]) {
        const updatedData: AppData = {
          ...currentData,
          assignmentsCache: {
            ...currentData.assignmentsCache,
            assignments: {
              ...currentData.assignmentsCache.assignments,
            },
          },
        };
        delete updatedData.assignmentsCache!.assignments[projectId];
        writeDataToStorage(updatedData);
      }

      await getProjectAssignments(projectId);
    },
    [getProjectAssignments],
  );

  const getFilteredAssignments = useCallback(
    (projectId: string, assignmentType: string): Assignment[] => {
      const cachedAssignments = data.assignmentsCache?.assignments[projectId];
      const projectAssignments = cachedAssignments?.response.assignments || [];

      switch (assignmentType) {
        case 'assignment_translation':
          // For translation: show parsing/ETL assignments
          return projectAssignments.filter((assignment: Assignment) => {
            const assignmentTypeValue =
              typeof assignment.assignment_type === 'string'
                ? assignment.assignment_type
                : assignment.assignment_type?.value;
            return (
              assignmentTypeValue === 'assignment_document_parsing' ||
              assignmentTypeValue === 'assignment_data_etl'
            );
          });
        case 'assignment_translation_review':
          // For review: show translation assignments
          return projectAssignments.filter((assignment: Assignment) => {
            const assignmentTypeValue =
              typeof assignment.assignment_type === 'string'
                ? assignment.assignment_type
                : assignment.assignment_type?.value;
            return assignmentTypeValue === 'assignment_translation';
          });
        default:
          return projectAssignments;
      }
    },
    [data.assignmentsCache],
  );

  return {
    assignments: data.assignmentsCache?.assignments || {},
    assignmentsLoading: loading,
    error,
    getProjectAssignments,
    refreshProjectAssignments,
    getFilteredAssignments,
  };
};
