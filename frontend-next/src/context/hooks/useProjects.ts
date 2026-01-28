import { useCallback, useRef, useState } from 'react';
import { CACHE_DURATIONS, isCacheValid, logCacheAction } from '@/context/utils';
import * as localApi from '@/services/mock/api/localApi';
import type {
  ApiError,
  AppData,
  CreateProjectData,
  Project,
  UpdateProjectData,
} from '@/types/AppData';

// Backend API response types
interface BackendFileToTranslate {
  id?: number;
  file_uuid?: string;
  file_name: string;
  file_size?: number;
  file_type?: string;
  word_count?: number;
  source_language?: string;
  target_languages?: string[];
  methodology?: string;
}

interface BackendReferenceFile {
  id?: number;
  file_name: string;
  file_size?: number;
  file_type?: string;
  word_count?: number;
}

interface BackendProjectParameters {
  files_to_translate?: BackendFileToTranslate[];
  reference_files?: BackendReferenceFile[];
  translation_methodology?: string;
  description?: string;
  therapeutic_area?: string;
  client_organization?: string;
  localization_organization?: string;
  source_locale?: string;
  priority?: string;
  target_date?: string;
  [key: string]: unknown;
}

interface BackendProjectResponse {
  id: number;
  organization_id: number;
  title: string;
  status: string;
  custom_status?: string | null;
  custom_status_id?: number | null;
  priority?: string | null;
  start_date?: string | null;
  target_date?: string | null;
  created_at: string;
  updated_at: string;
  target_languages?: string[];
  source_locale?: string | null;
  parameters?: BackendProjectParameters | null;
  client_organization?: { id: number; name?: string | null } | null;
  requester?: { id: number; name?: string; email?: string } | null;
}

interface ProjectsListApiResponse {
  projects: BackendProjectResponse[];
  total_pages?: number;
  page?: number;
  total_count?: number;
}

type SingleProjectApiResponse = BackendProjectResponse;

interface UseProjectsOptions {
  data: AppData;
  setData: (data: AppData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  currentOrganizationId: string | null;
}

interface UseProjectsReturn {
  projects: Project[];
  projectsLoading: boolean;
  getProjects: (organizationId?: string, page?: number, append?: boolean) => Promise<Project[]>;
  refreshProjects: (organizationId?: string) => Promise<void>;
  getProjectById: (id: string) => Promise<Project>;
  getProjectByIdSmart: (id: string) => Promise<Project>;
  createProject: (projectData: CreateProjectData) => Promise<Project>;
  updateProject: (id: string, updates: UpdateProjectData) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
}

export const useProjects = ({
  data,
  setData,
  setLoading,
  setError,
  currentOrganizationId,
}: UseProjectsOptions): UseProjectsReturn => {
  const [projectsLoading, setProjectsLoading] = useState<boolean>(false);

  // Ref to access current data without causing dependency issues
  const dataRef = useRef(data);
  dataRef.current = data;

  // Immediate request state tracking (synchronous)
  const requestStateRef = useRef({
    projectsRequesting: false,
  });

  // Computed projects value
  const projects =
    currentOrganizationId &&
    data.projectsCache &&
    data.projectsCache.organizationId === currentOrganizationId
      ? data.projectsCache.projects
      : [];

  const getProjects = useCallback(
    async (
      organizationId?: string,
      page: number = 1,
      append: boolean = false,
    ): Promise<Project[]> => {
      const currentData = dataRef.current;
      const currentOrgId = currentData.organizationsCache?.currentOrganizationId;
      const orgId = organizationId || currentOrgId;

      if (!orgId) {
        return [];
      }

      // Immediate synchronous deduplication check (skip if appending - allow concurrent loads)
      if (!append && (requestStateRef.current.projectsRequesting || projectsLoading)) {
        logCacheAction('hit', `projects_${orgId}`, 'already requesting');
        return currentData.projectsCache?.projects || [];
      }

      try {
        // Set synchronous flag immediately to prevent other calls (only for non-append)
        if (!append) {
          requestStateRef.current.projectsRequesting = true;
        }
        setProjectsLoading(true);

        // Check cache first (only for initial load, not when appending)
        const cachedProjects = currentData.projectsCache;
        if (
          !append &&
          cachedProjects &&
          cachedProjects.organizationId === orgId &&
          isCacheValid(cachedProjects.timestamp, CACHE_DURATIONS.PROJECTS) &&
          cachedProjects.totalProjectsPages !== null &&
          cachedProjects.totalProjectsPages !== undefined &&
          page === 1
        ) {
          logCacheAction('hit', `projects_${orgId}`, `${cachedProjects.projects.length} items`);
          return cachedProjects.projects;
        }

        logCacheAction(
          'miss',
          `projects_${orgId}`,
          `fetching page ${page} from API${append ? ' (appending)' : ''}`,
        );

        // Fetch from API with pagination
        const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
        const url = new URL(buildApiUrl(API_ENDPOINTS.PROJECTS));
        url.searchParams.set('organization_id', orgId);
        url.searchParams.set('page', String(page));
        url.searchParams.set('per_page', '25');
        const response = await fetch(url.toString());

        if (!response.ok) {
          throw new Error(`Failed to fetch projects: ${response.status}`);
        }

        const result = (await response.json()) as ProjectsListApiResponse;

        if (result.projects) {
          // Map backend projects to frontend format
          const mappedProjects: Project[] = result.projects.map((project) => {
            // Extract word count information from parameters
            const filesToTranslate = project.parameters?.files_to_translate || [];
            const referenceFiles = project.parameters?.reference_files || [];

            // Calculate word counts
            const filesToTranslateWordCount = filesToTranslate.reduce((sum: number, file) => {
              return sum + (file.word_count || 0);
            }, 0);

            const referenceFilesWordCount = referenceFiles.reduce((sum: number, file) => {
              return sum + (file.word_count || 0);
            }, 0);

            const totalWordCount = filesToTranslateWordCount + referenceFilesWordCount;

            // Convert priority to valid union type
            const validPriority =
              project.priority === 'low' ||
              project.priority === 'normal' ||
              project.priority === 'high' ||
              project.priority === 'urgent'
                ? project.priority
                : ('normal' as 'low' | 'normal' | 'high' | 'urgent');

            return {
              id: String(project.id),
              organizationId: String(project.organization_id),
              name: project.title || 'Untitled Project',
              description: project.parameters?.description || '',
              status: project.status,
              statusLabel: project.custom_status || project.status,
              priority: validPriority,
              targetDate: project.target_date ?? undefined,
              startDate: project.start_date ?? undefined,
              filesCount: filesToTranslate.length + referenceFiles.length,
              lastChange: project.updated_at,
              translate: project.target_languages || [],
              methodology: project.parameters?.translation_methodology || 'forward',
              documentsToTranslate: filesToTranslate.map((f) => f.file_name).filter(Boolean),
              referenceDocuments: referenceFiles.map((f) => f.file_name).filter(Boolean),
              filesToTranslateCount: filesToTranslate.length,
              referenceFilesCount: referenceFiles.length,
              totalWordCount: totalWordCount > 0 ? totalWordCount : undefined,
              filesToTranslateWordCount:
                filesToTranslateWordCount > 0 ? filesToTranslateWordCount : undefined,
              referenceFilesWordCount:
                referenceFilesWordCount > 0 ? referenceFilesWordCount : undefined,
              // Additional parameters from Zendesk
              therapeuticArea: project.parameters?.therapeutic_area,
              clientOrganization:
                project.client_organization?.name ||
                (typeof project.parameters?.client_organization === 'string'
                  ? project.parameters.client_organization
                  : project.parameters?.client_organization),
              localizationOrganization: project.parameters?.localization_organization,
              sourceLocale: project.source_locale ?? project.parameters?.source_locale ?? undefined,
              // Store the complete parameters object for future use
              parameters: project.parameters
                ? {
                    ...project.parameters,
                    files_to_translate: project.parameters.files_to_translate?.map((file) => ({
                      id: file.id ?? 0,
                      file_uuid: file.file_uuid,
                      file_name: file.file_name,
                      file_size: file.file_size ?? 0,
                      file_type: file.file_type ?? '',
                      word_count: file.word_count,
                      source_language: file.source_language ?? '',
                      target_languages: file.target_languages ?? [],
                      methodology: file.methodology ?? '',
                    })),
                    reference_files: project.parameters.reference_files?.map((file) => ({
                      id: file.id ?? 0,
                      file_name: file.file_name,
                      file_size: file.file_size ?? 0,
                      file_type: file.file_type ?? '',
                      word_count: file.word_count,
                    })),
                  }
                : undefined,
              customStatus:
                project.custom_status && project.custom_status_id
                  ? { id: project.custom_status_id, label: project.custom_status }
                  : undefined,
              createdAt: project.created_at,
              updatedAt: project.updated_at,
            };
          });

          // Determine total pages and current page if available
          const totalProjectsPages =
            currentData.projectsCache?.totalProjectsPages !== undefined &&
            currentData.projectsCache?.totalProjectsPages !== null
              ? currentData.projectsCache.totalProjectsPages
              : result.total_pages !== undefined
                ? result.total_pages
                : null;
          const loadedProjectsPage = result.page !== undefined ? result.page : null;
          const totalCount =
            result.total_count !== undefined && result.total_count !== null
              ? result.total_count
              : currentData.projectsCache?.totalCount !== undefined &&
                  currentData.projectsCache?.totalCount !== null
                ? currentData.projectsCache.totalCount
                : null;

          // Handle appending vs replacing projects
          let finalProjects: Project[];
          if (
            append &&
            currentData.projectsCache &&
            currentData.projectsCache.organizationId === orgId
          ) {
            // Append new projects to existing ones, avoiding duplicates
            const existingProjects = currentData.projectsCache.projects || [];
            const existingIds = new Set(existingProjects.map((p) => p.id));
            const newProjects = mappedProjects.filter((p) => !existingIds.has(p.id));
            finalProjects = [...existingProjects, ...newProjects];
            logCacheAction(
              'set',
              `projects_${orgId}`,
              `added ${newProjects.length} new projects (page ${page})`,
            );
          } else {
            // Replace projects (initial load)
            finalProjects = mappedProjects;
          }

          // Update cache in data
          const updatedData = {
            ...currentData,
            projectsCache: {
              projects: finalProjects,
              organizationId: orgId,
              timestamp: Date.now(),
              totalProjectsPages,
              loadedProjectsPage,
              totalCount,
            },
          };

          // Save to localStorage
          const { writeDataToStorage } = await import('@/services/mock/localStorage');
          writeDataToStorage(updatedData);
          setData(updatedData);

          logCacheAction('set', `projects_${orgId}`, `${finalProjects.length} items cached`);
          return finalProjects;
        } else {
          logCacheAction('miss', `projects_${orgId}`, 'API returned empty');
          return [];
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        logCacheAction('miss', `projects_${orgId}`, `error: ${errorMessage}`);
        return [];
      } finally {
        requestStateRef.current.projectsRequesting = false;
        setProjectsLoading(false);
      }
    },
    [setData, setProjectsLoading, projectsLoading],
  );

  const refreshProjects = async (organizationId?: string): Promise<void> => {
    const currentData = dataRef.current;
    const currentOrgId = currentData.organizationsCache?.currentOrganizationId;
    const orgId = organizationId || currentOrgId;
    if (!orgId) return;

    try {
      setProjectsLoading(true);

      // Force refresh by removing cache
      const updatedData = {
        ...currentData,
        projectsCache: undefined,
      };

      const { writeDataToStorage } = await import('@/services/mock/localStorage');
      writeDataToStorage(updatedData);
      setData(updatedData);

      logCacheAction('clear', `projects_${orgId}`, 'forced refresh');

      // Fetch fresh data
      await getProjects(orgId);
    } catch (error) {
      console.error('Error refreshing projects:', error);
    } finally {
      setProjectsLoading(false);
    }
  };

  // Smart project loading with localStorage cache and backend fallback
  const getProjectByIdSmart = useCallback(
    async (id: string): Promise<Project> => {
      try {
        // 1. Check if project exists in projects cache
        const currentData = dataRef.current;

        const cachedProjects = currentData.projectsCache?.projects || [];
        const projectInCache = cachedProjects.find((p) => p.id === id);

        // Debug logging
        console.log(`getProjectByIdSmart: Looking for project ${id}`, {
          cachedProjectsCount: cachedProjects.length,
          projectInCache: !!projectInCache,
          currentOrgId: currentData.projectsCache?.organizationId,
          availableProjectIds: cachedProjects.map((p) => p.id),
        });

        // 2. If project is in cache, return it directly
        if (projectInCache) {
          logCacheAction('hit', `project_${id}`, 'using cached project');
          return projectInCache;
        }

        // 3. Project not in cache, try to refresh projects cache for current org
        logCacheAction('miss', `project_${id}`, 'not in cache, trying to refresh projects cache');

        const currentOrgId = currentData.projectsCache?.organizationId;
        if (currentOrgId) {
          try {
            await getProjects(currentOrgId);

            // Check again after refresh
            const refreshedData = dataRef.current;
            const refreshedProjects = refreshedData.projectsCache?.projects || [];
            const projectAfterRefresh = refreshedProjects.find((p) => p.id === id);

            if (projectAfterRefresh) {
              logCacheAction('hit', `project_refresh_${id}`, 'found after cache refresh');
              return projectAfterRefresh;
            }
          } catch (refreshErr) {
            console.error(`getProjectByIdSmart: Failed to refresh projects cache:`, refreshErr);
          }
        }

        // 4. Try to fetch the project directly from backend API
        logCacheAction('miss', `project_${id}`, 'trying direct API fetch');
        try {
          const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
          const response = await fetch(buildApiUrl(API_ENDPOINTS.PROJECTS + `/${id}`));

          if (!response.ok) {
            if (response.status === 404) {
              logCacheAction('miss', `project_${id}`, 'project not found in backend');
              throw new Error('Project not found');
            }
            logCacheAction('miss', `project_${id}`, `API error: ${response.status}`);
            throw new Error(`Failed to fetch project: ${response.status}`);
          }

          const result = (await response.json()) as SingleProjectApiResponse;

          // Map backend project to frontend format (same logic as getProjects)
          const backendProject = result;

          // Extract word count information from parameters
          const filesToTranslate = backendProject.parameters?.files_to_translate || [];
          const referenceFiles = backendProject.parameters?.reference_files || [];

          // Calculate word counts
          const filesToTranslateWordCount = filesToTranslate.reduce((sum: number, file) => {
            return sum + (file.word_count || 0);
          }, 0);

          const referenceFilesWordCount = referenceFiles.reduce((sum: number, file) => {
            return sum + (file.word_count || 0);
          }, 0);

          const totalWordCount = filesToTranslateWordCount + referenceFilesWordCount;

          // Convert priority to valid union type
          const validPriority =
            backendProject.priority === 'low' ||
            backendProject.priority === 'normal' ||
            backendProject.priority === 'high' ||
            backendProject.priority === 'urgent'
              ? backendProject.priority
              : ('normal' as 'low' | 'normal' | 'high' | 'urgent');

          const mappedProject: Project = {
            id: String(backendProject.id),
            organizationId: String(backendProject.organization_id),
            name: backendProject.title || 'Untitled Project',
            description: backendProject.parameters?.description || '',
            status: backendProject.status,
            statusLabel: backendProject.custom_status || backendProject.status,
            priority: validPriority,
            targetDate: backendProject.target_date ?? undefined,
            filesCount: filesToTranslate.length + referenceFiles.length,
            lastChange: backendProject.updated_at,
            translate: backendProject.target_languages || [],
            methodology: backendProject.parameters?.translation_methodology || 'forward',
            documentsToTranslate: filesToTranslate.map((f) => f.file_name).filter(Boolean),
            referenceDocuments: referenceFiles.map((f) => f.file_name).filter(Boolean),
            filesToTranslateCount: filesToTranslate.length,
            referenceFilesCount: referenceFiles.length,
            totalWordCount: totalWordCount > 0 ? totalWordCount : undefined,
            filesToTranslateWordCount:
              filesToTranslateWordCount > 0 ? filesToTranslateWordCount : undefined,
            referenceFilesWordCount:
              referenceFilesWordCount > 0 ? referenceFilesWordCount : undefined,
            // Additional parameters from Zendesk
            therapeuticArea: backendProject.parameters?.therapeutic_area,
            clientOrganization:
              backendProject.client_organization?.name ||
              (typeof backendProject.parameters?.client_organization === 'string'
                ? backendProject.parameters.client_organization
                : typeof backendProject.parameters?.client_organization === 'object' &&
                    backendProject.parameters.client_organization !== null &&
                    'name' in backendProject.parameters.client_organization
                  ? (backendProject.parameters.client_organization as { name?: string }).name
                  : backendProject.parameters?.client_organization),
            localizationOrganization: backendProject.parameters?.localization_organization,
            requester: backendProject.requester || null,
            sourceLocale:
              backendProject.source_locale ?? backendProject.parameters?.source_locale ?? undefined,
            // Store the complete parameters object for future use
            parameters: backendProject.parameters
              ? {
                  ...backendProject.parameters,
                  files_to_translate: backendProject.parameters.files_to_translate?.map((file) => ({
                    id: file.id ?? 0,
                    file_uuid: file.file_uuid,
                    file_name: file.file_name,
                    file_size: file.file_size ?? 0,
                    file_type: file.file_type ?? '',
                    word_count: file.word_count,
                    source_language: file.source_language ?? '',
                    target_languages: file.target_languages ?? [],
                    methodology: file.methodology ?? '',
                  })),
                  reference_files: backendProject.parameters.reference_files?.map((file) => ({
                    id: file.id ?? 0,
                    file_name: file.file_name,
                    file_size: file.file_size ?? 0,
                    file_type: file.file_type ?? '',
                    word_count: file.word_count,
                  })),
                }
              : undefined,
            customStatus:
              backendProject.custom_status && backendProject.custom_status_id
                ? { id: backendProject.custom_status_id, label: backendProject.custom_status }
                : undefined,
            createdAt: backendProject.created_at,
            updatedAt: backendProject.updated_at,
          };

          // Cache the project data
          const orgId = mappedProject.organizationId;
          const existingProjects = currentData.projectsCache?.projects || [];
          const updatedProjects = existingProjects.some((p) => p.id === mappedProject.id)
            ? existingProjects.map((p) => (p.id === mappedProject.id ? mappedProject : p))
            : [...existingProjects, mappedProject];
          const updatedData = {
            ...currentData,
            projectsCache: {
              projects: updatedProjects,
              organizationId: currentData.projectsCache?.organizationId || orgId,
              timestamp: Date.now(),
              totalProjectsPages: null,
              loadedProjectsPage: null,
            },
          };

          // Save to localStorage
          const { writeDataToStorage } = await import('@/services/mock/localStorage');
          writeDataToStorage(updatedData);
          setData(updatedData);

          logCacheAction('set', `project_${id}`, 'cached project from direct API fetch');
          return mappedProject;
        } catch (apiErr) {
          console.error(`getProjectByIdSmart: Direct API fetch failed for ${id}:`, apiErr);
          // Continue to final error handling
        }

        // 5. Project not found anywhere
        logCacheAction('miss', `project_${id}`, 'project not found');
        throw new Error('Project not found');
      } catch (err) {
        console.error(`getProjectByIdSmart: Error loading project ${id}:`, err);

        // If backend fails but we have basic project data, return that
        const currentData = dataRef.current;
        const cachedProjects = currentData.projectsCache?.projects || [];
        const projectInCache = cachedProjects.find((p) => p.id === id);
        if (projectInCache) {
          logCacheAction('hit', `project_fallback_${id}`, 'using basic data after backend error');
          return projectInCache;
        }

        // No data available anywhere
        const apiError = err as ApiError;
        setError(apiError.message || 'Project not found');
        throw new Error('Project not found');
      }
    },
    [setError, getProjects, setData],
  );

  const getProjectById = async (id: string): Promise<Project> => {
    try {
      const response = await localApi.getProjectById(id);
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to get project');
      throw err;
    }
  };

  const createProject = async (projectData: CreateProjectData): Promise<Project> => {
    try {
      setLoading(true);
      const response = await localApi.createProject(projectData);

      logCacheAction('clear', 'projects', 'invalidated after create');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to create project');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProject = async (id: string, updates: UpdateProjectData): Promise<Project> => {
    try {
      setLoading(true);
      const response = await localApi.updateProject(id, updates);

      logCacheAction('clear', `project_${id}`, 'invalidated after update');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to update project');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (id: string): Promise<void> => {
    try {
      setLoading(true);
      await localApi.deleteProject(id);

      logCacheAction('clear', `project_${id}`, 'invalidated after delete');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to delete project');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    projects,
    projectsLoading,
    getProjects,
    refreshProjects,
    getProjectById,
    getProjectByIdSmart,
    createProject,
    updateProject,
    deleteProject,
  };
};
