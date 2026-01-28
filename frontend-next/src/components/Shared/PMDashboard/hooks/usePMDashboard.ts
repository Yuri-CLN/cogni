'use client';

import { useMemo } from 'react';
import { useAppData } from '@/context/AppDataContext';
import { getProjectsFn } from '@/services/queriesFn/projectsFn';
import { getUsersFn } from '@/services/queriesFn/usersFn';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import type { Project, User } from '@/types/AppData';
import { useApiQuery } from '@/utils/reactQueryUtils';
import { useAccess } from "@/hooks";
import { ACCESS_KEYS } from "@/permissions";

interface Locale {
  value?: string;
  label?: string;
  rawName?: string;
  id?: string;
  code?: string;
  nativeName?: string;
  symbol?: string;
}

export interface UserLanguageBreakdown {
  language: string;
  languageCode: string;
  count: number;
  percentage: number;
}

export interface PMDashboardMetrics {
  totalProjects: number;
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
}

export interface UsePMDashboardReturn {
  projects: Project[];
  recentProjects: Project[];
  users: User[];
  userLanguageBreakdown: UserLanguageBreakdown[];
  projectLanguageBreakdown: UserLanguageBreakdown[];
  metrics: PMDashboardMetrics;
  totalProjectsCount?: number;
  loading: boolean;
  error: string | null;
}

export function usePMDashboard(): UsePMDashboardReturn {
  const { nLocales } = useAppData();
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const { canRead: canReadProjects } = useAccess(ACCESS_KEYS.PROJECTS);
  const { canRead: canReadUsers } = useAccess(ACCESS_KEYS.USERS);

  const orgId = currentOrganization?.id;
  const shouldFetchProjectsData = canReadProjects && !!orgId;
  const shouldFetchUsersData = canReadUsers && !!orgId;

  // React Query for projects
  const {
    data: projectsResponse,
    isLoading: projectsLoading,
    error: projectsError,
  } = useApiQuery<{
    projects: Project[];
    total_count?: number;
  }>(
    ['projects-list', orgId],
    () => getProjectsFn({ page: 1, per_page: 100, organization_id: orgId as string }),
    {
      enabled: shouldFetchProjectsData,
      staleTime: 1000 * 60 * 5,
    },
  );

  // React Query for users
  const {
    data: usersData,
    isLoading: usersLoading,
    error: usersError,
  } = useApiQuery<{
    users: User[];
    total_count: number;
  }>(['users', orgId], () => getUsersFn(orgId as string), {
    enabled: shouldFetchUsersData,
    staleTime: 1000 * 60 * 5,
  });

  const projects = useMemo(() => {
    return projectsResponse?.projects || [];
  }, [projectsResponse?.projects]);

  const users = useMemo(() => {
    return usersData?.users || [];
  }, [usersData?.users]);

  const recentProjects = useMemo(() => {
    if (!projects.length) return [];
    return [...projects].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [projects]);

  // Calculate user language breakdown
  const userLanguageBreakdown = useMemo(() => {
    const languageCounts: Record<string, { count: number; code: string }> = {};
    let totalLanguageInstances = 0;
    users.forEach((user) => {
      user.details?.languages?.forEach((lang) => {
        const locale = (nLocales as Locale[]).find(
          (l) => l.value === lang || l.id === lang || l.code === lang,
        );

        const languageName: string = locale?.label || locale?.rawName || String(lang);
        const languageCode: string = locale?.code || locale?.value || String(lang);

        languageCounts[languageName] = languageCounts[languageName]
          ? { count: languageCounts[languageName].count + 1, code: languageCode }
          : { count: 1, code: languageCode };

        totalLanguageInstances++;
      });
    });

    const allLanguages = Object.entries(languageCounts)
      .map(([language, { count, code }]) => ({
        language,
        languageCode: code,
        count,
        percentage: totalLanguageInstances ? Math.round((count / totalLanguageInstances) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .filter((item) => item.count > 0);

    const topLanguages = allLanguages.slice(0, 9);
    const restLanguages = allLanguages.slice(9);
    if (restLanguages.length) {
      const restCount = restLanguages.reduce((sum, lang) => sum + lang.count, 0);
      const restPercentage = totalLanguageInstances
        ? Math.round((restCount / totalLanguageInstances) * 100)
        : 0;
      return [
        ...topLanguages,
        { language: 'Rest', languageCode: 'REST', count: restCount, percentage: restPercentage },
      ];
    }
    return topLanguages;
  }, [users, nLocales]);

  // Calculate project language breakdown
  const projectLanguageBreakdown = useMemo(() => {
    if (!projects.length) return [];
    const languageCounts: Record<string, number> = {};
    let totalLanguageInstances = 0;
    projects.forEach((project) => {
      project.parameters?.files_to_translate?.forEach((file) => {
        file.target_languages?.forEach((lang) => {
          languageCounts[lang] = (languageCounts[lang] || 0) + 1;
          totalLanguageInstances++;
        });
      });
    });

    const languages = Object.entries(languageCounts)
      .map(([languageCode, count]) => ({
        language: languageCode,
        languageCode,
        count,
        percentage: Math.round(totalLanguageInstances ? (count / totalLanguageInstances) * 100 : 0),
      }))
      .sort((a, b) => b.count - a.count);

    const topLanguages = languages.slice(0, 9);
    const restLanguages = languages.slice(9);
    if (restLanguages.length) {
      const restCount = restLanguages.reduce((sum, item) => sum + item.count, 0);
      const restPercentage = restLanguages.reduce((sum, item) => sum + item.percentage, 0);
      return [
        ...topLanguages,
        {
          language: 'Rest',
          languageCode: 'REST',
          count: restCount,
          percentage: Math.round(restPercentage),
        },
      ];
    }
    return topLanguages;
  }, [projects]);

  // Calculate metrics
  const metrics = useMemo((): PMDashboardMetrics => {
    const activeUsers = users.filter((user) => {
      if (!user.athena_last_login_at) return false;
      const lastLogin = new Date(user.athena_last_login_at);
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      return lastLogin >= oneMonthAgo;
    }).length;

    const newUsers = users.filter((user) => {
      if (!user.created_at) return false;
      const createdAt = new Date(user.created_at);
      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);
      return createdAt >= thisMonth;
    }).length;

    return {
      totalProjects: projects.length,
      totalUsers: users.length,
      activeUsers,
      newUsers,
    };
  }, [projects, users]);

  const loading = (shouldFetchProjectsData && projectsLoading) || (shouldFetchUsersData && usersLoading);

  const error =
    projectsError || usersError
      ? projectsError instanceof Error
        ? projectsError.message
        : usersError instanceof Error
          ? usersError.message
          : 'Unknown error'
      : null;

  return {
    projects,
    recentProjects,
    users,
    userLanguageBreakdown,
    projectLanguageBreakdown,
    metrics,
    totalProjectsCount: projectsResponse?.total_count,
    loading,
    error,
  };
}
