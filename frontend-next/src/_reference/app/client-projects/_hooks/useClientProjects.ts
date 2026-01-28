'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchClientProjects, type ProjectListResponse } from '@/services/clientProjects.service';

export type Project = ProjectListResponse['projects'][number];

export const useClientProjects = (
  organizationId?: string | number,
  organizationsLoading?: boolean,
) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const organizationIdNumber =
    typeof organizationId === 'number'
      ? organizationId
      : typeof organizationId === 'string'
        ? Number(organizationId)
        : undefined;

  const loadClientProjects = useCallback(
    async (page: number = 1) => {
      // Don't fetch if organizations are still loading
      if (organizationsLoading) {
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const response: ProjectListResponse = await fetchClientProjects({
          page,
          per_page: 25,
          organization_id: Number.isFinite(organizationIdNumber as number)
            ? organizationIdNumber
            : undefined,
        });

        setProjects(response.projects);
        setTotalCount(response.total_count);
        setCurrentPage(response.page);
        setTotalPages(response.total_pages);
      } catch (err) {
        console.error('Error loading client projects:', err);
        setError('Failed to load projects. Please try again.');
        setProjects([]);
        setTotalCount(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    },
    [organizationIdNumber, organizationsLoading],
  );

  useEffect(() => {
    // Only load projects once organizations are loaded
    if (!organizationsLoading) {
      loadClientProjects(1);
    }
  }, [loadClientProjects, organizationsLoading]);

  return {
    projects,
    loading,
    error,
    totalCount,
    currentPage,
    totalPages,
    setCurrentPage,
    loadClientProjects,
  };
};
