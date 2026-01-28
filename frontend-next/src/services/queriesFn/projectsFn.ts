import { API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';
import type { Project } from '@/types/AppData';

export interface IGetProjectsParams {
  page?: number;
  per_page?: number;
  organization_id?: string;
}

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

export interface IProjectsResponse {
  projects: BackendProjectResponse[];
  total_pages?: number;
  page?: number;
  total_count?: number;
}

export interface IProjectsPageResponse {
  projects: Project[];
  total_pages?: number;
  page?: number;
  total_count?: number;
  nextPage?: number;
}

const mapBackendProjectToFrontend = (project: BackendProjectResponse): Project => {
  const filesToTranslate = project.parameters?.files_to_translate || [];
  const referenceFiles = project.parameters?.reference_files || [];

  const filesToTranslateWordCount = filesToTranslate.reduce(
    (sum: number, file: BackendFileToTranslate) => {
      return sum + (file.word_count || 0);
    },
    0,
  );

  const referenceFilesWordCount = referenceFiles.reduce(
    (sum: number, file: BackendReferenceFile) => {
      return sum + (file.word_count || 0);
    },
    0,
  );

  const totalWordCount = filesToTranslateWordCount + referenceFilesWordCount;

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
    documentsToTranslate: filesToTranslate
      .map((f: BackendFileToTranslate) => f.file_name)
      .filter(Boolean),
    referenceDocuments: referenceFiles
      .map((f: BackendReferenceFile) => f.file_name)
      .filter(Boolean),
    filesToTranslateCount: filesToTranslate.length,
    referenceFilesCount: referenceFiles.length,
    totalWordCount: totalWordCount > 0 ? totalWordCount : undefined,
    filesToTranslateWordCount:
      filesToTranslateWordCount > 0 ? filesToTranslateWordCount : undefined,
    referenceFilesWordCount: referenceFilesWordCount > 0 ? referenceFilesWordCount : undefined,
    therapeuticArea: project.parameters?.therapeutic_area,
    clientOrganization:
      project.client_organization?.name ||
      (typeof project.parameters?.client_organization === 'string'
        ? project.parameters.client_organization
        : project.parameters?.client_organization),
    localizationOrganization: project.parameters?.localization_organization,
    sourceLocale: project.source_locale ?? project.parameters?.source_locale ?? undefined,
    requester: project.requester || null,
    parameters: project.parameters
      ? {
          ...project.parameters,
          files_to_translate: project.parameters.files_to_translate?.map(
            (file: BackendFileToTranslate) => ({
              id: file.id ?? 0,
              file_uuid: file.file_uuid,
              file_name: file.file_name,
              file_size: file.file_size ?? 0,
              file_type: file.file_type ?? '',
              word_count: file.word_count,
              source_language: file.source_language ?? '',
              target_languages: file.target_languages ?? [],
              methodology: file.methodology ?? '',
            }),
          ),
          reference_files: project.parameters.reference_files?.map(
            (file: BackendReferenceFile) => ({
              id: file.id ?? 0,
              file_name: file.file_name,
              file_size: file.file_size ?? 0,
              file_type: file.file_type ?? '',
              word_count: file.word_count,
            }),
          ),
        }
      : undefined,
    customStatus:
      project.custom_status && project.custom_status_id
        ? { id: project.custom_status_id, label: project.custom_status }
        : undefined,
    createdAt: project.created_at,
    updatedAt: project.updated_at,
  };
};

export const getProjectsFn = async (
  params?: IGetProjectsParams,
): Promise<{
  projects: Project[];
  total_count?: number;
}> => {
  const urlParams: Record<string, string | number> = {};

  if (params?.page) {
    urlParams.page = params.page;
  }
  if (params?.per_page) {
    urlParams.per_page = params.per_page;
  }
  if (params?.organization_id) {
    urlParams.organization_id = params.organization_id;
  }

  const response = await api.get<IProjectsResponse>(
    API_ENDPOINTS.PROJECTS,
    Object.keys(urlParams).length > 0 ? urlParams : undefined,
  );

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch projects: ${response.message || response.status}`);
  }

  const data = response.data;
  if (!data) {
    throw new Error('Invalid response: data is missing');
  }

  const mappedProjects = (data.projects || [])
    .map((project) => {
      try {
        return mapBackendProjectToFrontend(project);
      } catch (error) {
        console.error('Error mapping project:', project, error);
        return null;
      }
    })
    .filter((project): project is Project => project !== null);

  return {
    projects: mappedProjects,
    total_count: data.total_count,
  };
};

export const getProjectsPageFn = async ({
  pageParam = 1,
  organization_id,
  per_page = 25,
}: {
  pageParam?: number;
  organization_id?: string;
  per_page?: number;
}): Promise<IProjectsPageResponse> => {
  try {
    const urlParams: Record<string, string | number> = {
      page: pageParam,
      per_page,
    };

    // Only add organization_id if it's a valid value
    if (organization_id && organization_id !== 'undefined' && organization_id !== 'null') {
      urlParams.organization_id = organization_id;
    }

    const response = await api.get<IProjectsResponse>(API_ENDPOINTS.PROJECTS, urlParams);

    // Check for server errors (500, 502, 503, etc.)
    if (response.status && response.status >= 500) {
      throw new Error(
        `Internal Server Error: The server encountered an error while processing your request. Please try again later.`,
      );
    }

    if (!response.success || !response.data) {
      const errorMessage =
        response.status === 404
          ? 'Projects not found'
          : response.status === 403
            ? 'You do not have permission to view projects'
            : response.status === 401
              ? 'Unauthorized: Please log in again'
              : response.message ||
                `Failed to fetch projects (Status: ${response.status || 'unknown'})`;
      throw new Error(errorMessage);
    }

    const data = response.data;
    if (!data) {
      throw new Error('Invalid response: data is missing');
    }
    const currentPage = data.page || pageParam;
    const totalPages = data.total_pages ?? 0;
    const projectsCount = data.projects?.length || 0;

    // Calculate nextPage - if we got a full page, always try to load next page
    // This handles cases where API returns incorrect total_pages or total_count
    let nextPage: number | undefined;

    // If we got a full page of results (projectsCount >= per_page), assume there might be more
    // This is more reliable than trusting total_pages, which might be incorrect
    if (projectsCount >= per_page) {
      nextPage = currentPage + 1;
    } else {
      // If we got less than per_page, we're definitely on the last page
      nextPage = undefined;
    }

    // Safely map projects with error handling
    const mappedProjects = (data.projects || []).map((project) => {
      try {
        return mapBackendProjectToFrontend(project);
      } catch (error) {
        console.error('Error mapping project:', project, error);
        // Return a minimal valid project object if mapping fails
        return {
          id: String(project.id || 'unknown'),
          organizationId: String(project.organization_id || 'unknown'),
          name: project.title || 'Untitled Project',
          description: '',
          status: project.status || 'unknown',
          statusLabel: project.custom_status || project.status || 'unknown',
          priority: 'normal' as const,
          targetDate: project.target_date ?? undefined,
          filesCount: 0,
          lastChange: project.updated_at || project.created_at || new Date().toISOString(),
          translate: project.target_languages || [],
          methodology: 'forward',
          documentsToTranslate: [],
          referenceDocuments: [],
          filesToTranslateCount: 0,
          referenceFilesCount: 0,
          createdAt: project.created_at || new Date().toISOString(),
          updatedAt: project.updated_at || project.created_at || new Date().toISOString(),
        };
      }
    });

    return {
      projects: mappedProjects,
      total_pages: totalPages ?? 0,
      page: currentPage,
      total_count: data.total_count ?? 0,
      nextPage,
    };
  } catch (error) {
    console.error('Error in getProjectsPageFn:', error);
    // Re-throw with more context if it's not already an Error
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      `Failed to fetch projects: ${typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : 'Unknown error'}`,
    );
  }
};

export const getProjectByIdFn = async (projectId: string): Promise<Project> => {
  const response = await api.get<BackendProjectResponse>(`${API_ENDPOINTS.PROJECTS}/${projectId}`);

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch project: ${response.message || response.status}`);
  }

  return mapBackendProjectToFrontend(response.data);
};

/**
 * Get client project by ID with fallback to regular projects endpoint
 * Tries client-projects endpoint first, falls back to projects if 404/405
 */
export const getClientProjectByIdFn = async (projectId: string): Promise<Project> => {
  const isDevelopment = process.env.NODE_ENV === 'development';

  try {
    // Try client-projects endpoint first
    const response = await api.get<BackendProjectResponse>(
      `${API_ENDPOINTS.CLIENT_PROJECTS}/${projectId}`,
    );

    if (response.success && response.data) {
      return mapBackendProjectToFrontend(response.data);
    }

    // If not successful and status is 404/405, try fallback
    if (response.status === 404 || response.status === 405) {
      if (isDevelopment) {
        console.warn(
          `[Client Project] Client-projects endpoint not available (${response.status}), falling back to /projects/:id`,
        );
      }
      // Fallback to regular projects endpoint
      return getProjectByIdFn(projectId);
    }

    // Other errors should be thrown
    throw new Error(`Failed to fetch client project: ${response.message || response.status}`);
  } catch (error) {
    // If error is 404/405, try fallback
    if (
      error instanceof Error &&
      (error.message.includes('404') || error.message.includes('405'))
    ) {
      if (isDevelopment) {
        console.warn(
          '[Client Project] Client-projects endpoint not available, falling back to /projects/:id',
        );
      }
      return getProjectByIdFn(projectId);
    }

    // Re-throw other errors
    throw error;
  }
};
