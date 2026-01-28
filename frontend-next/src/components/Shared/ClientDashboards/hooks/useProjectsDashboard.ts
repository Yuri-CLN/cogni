'use client';

import { useMemo } from 'react';
import { getStatusChartStyles, getStatusOrder } from '@/components/ui/StatusChip/config';
import { useAccentColor } from '@/hooks/useAccentColor';
import {
  getClientProjectsFn,
  type IClientProjectData,
} from '@/services/queriesFn/clientProjectsFn';
import { useAppSelector } from '@/store/hooks';
import { selectProjectsFilter } from '@/store/selectors/bidsFilterSelectors';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import { useApiQuery } from '@/utils/reactQueryUtils';
import { useAccess } from '@/hooks';
import { ACCESS_KEYS } from '@/permissions';

export interface StatusDistributionItem {
  status: string;
  count: number;
  percentage: number;
  order: number;
  // Chart styles matching Badge appearance
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

export interface ProjectsMetrics {
  totalProjects: number;
  totalWordCount: number;
  activeProjects: number;
}

export interface UseProjectsDashboardReturn {
  projects: IClientProjectData[];
  filteredProjects: IClientProjectData[];
  statusDistribution: StatusDistributionItem[];
  recentProjects: IClientProjectData[];
  metrics: ProjectsMetrics;
  loading: boolean;
  error: string | null;
}

export function useProjectsDashboard(): UseProjectsDashboardReturn {
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const { canRead: canReadClientProjects } = useAccess(ACCESS_KEYS.CLIENT_PROJECTS); // client access
  const projectsFilter = useAppSelector(selectProjectsFilter);
  const accentColor = useAccentColor();

  const orgId = currentOrganization?.id;
  const isClient = canReadClientProjects && !!orgId;

  // React Query for projects
  const {
    data: projects = [],
    isLoading: loading,
    error: queryError,
  } = useApiQuery<IClientProjectData[]>(
    canReadClientProjects ? ['client-projects', orgId] : ['client-projects', 'disabled'],
    () => {
      if (!isClient || !orgId) {
        throw new Error('Query should not be executed');
      }
      return getClientProjectsFn(orgId, 50);
    },
    {
      enabled: isClient,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  );

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : 'Unknown error'
    : null;

  // Filter projects based on projectsFilter from store
  const filteredProjects = useMemo(() => {
    if (!projectsFilter) return projects;
    return projects.filter((project) => {
      const status = (project.custom_status || project.status || 'unknown').toLowerCase();
      return status === projectsFilter.toLowerCase();
    });
  }, [projects, projectsFilter]);

  // Calculate status distribution for donut chart
  const statusDistribution = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    const total = projects.length;

    projects.forEach((project) => {
      const status = project.custom_status || project.status || 'unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    return Object.entries(statusCounts)
      .map(([status, count]) => {
        // Get chart styles using the new function that matches Badge styling
        const chartStyles = getStatusChartStyles(status, 'project', accentColor);

        return {
          status,
          count,
          percentage: total > 0 ? Math.round((count / total) * 100) : 0,
          order: getStatusOrder(status, 'project'),
          // Spread chart styles
          fill: chartStyles.fill,
          stroke: chartStyles.stroke,
          strokeWidth: chartStyles.strokeWidth,
          strokeDasharray: chartStyles.strokeDasharray,
        };
      })
      .sort((a, b) => a.order - b.order);
  }, [projects, accentColor]);

  // Get top 5 most recent projects from filtered results
  const recentProjects = useMemo(() => {
    return [...filteredProjects]
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, 5);
  }, [filteredProjects]);

  // Calculate metrics
  const metrics = useMemo((): ProjectsMetrics => {
    const totalWordCount = filteredProjects.reduce((total, project) => {
      const projectWords =
        project.parameters?.files_to_translate?.reduce(
          (sum, file) => sum + (Number(file.word_count) || 0),
          0,
        ) || 0;
      return total + projectWords;
    }, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeProjects = filteredProjects.filter((project) => {
      const updatedDate = new Date(project.updated_at);
      updatedDate.setHours(0, 0, 0, 0);
      return updatedDate.getTime() === today.getTime();
    }).length;

    return {
      totalProjects: filteredProjects.length,
      totalWordCount,
      activeProjects,
    };
  }, [filteredProjects]);

  return {
    projects,
    filteredProjects,
    statusDistribution,
    recentProjects,
    metrics,
    loading,
    error,
  };
}
