/**
 * Projects Service
 * Service for managing CogDebrief projects via API
 */

import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { api } from '@/lib/api';
import type {
  Project,
  CreateProjectInput,
  Scale,
  Participant,
  InterviewGuide,
  Document,
} from '@/types/projects';

export type CogDebriefProjectsPageResponse = {
  projects: Project[];
  total_count: number;
  nextPage: number | null;
};

/**
 * Get all projects
 */
export async function getProjects(): Promise<Project[]> {
  const response = await api.get<Project[]>(API_ENDPOINTS.COGDEBRIEF_PROJECTS);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch projects');
  }
  return response.data;
}

/**
 * Get projects page (for data grids / infinite pagination)
 */
export async function getProjectsPage(params: {
  page: number;
  perPage: number;
}): Promise<CogDebriefProjectsPageResponse> {
  const response = await api.get<CogDebriefProjectsPageResponse>(
    API_ENDPOINTS.COGDEBRIEF_PROJECTS_PAGE,
    {
      page: params.page,
      per_page: params.perPage,
    },
  );
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch projects page');
  }
  return response.data;
}

/**
 * Get project by ID
 */
export async function getProject(projectId: string): Promise<Project> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT, { projectId });
  const response = await api.get<Project>(endpoint);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch project');
  }
  return response.data;
}

/**
 * Create a new project
 */
export async function createProject(data: CreateProjectInput): Promise<Project> {
  const response = await api.post<Project>(API_ENDPOINTS.COGDEBRIEF_PROJECTS, data);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create project');
  }
  return response.data;
}

/**
 * Update project
 */
export async function updateProject(
  projectId: string,
  data: Partial<Project>,
): Promise<Project> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT, { projectId });
  const response = await api.put<Project>(endpoint, data);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update project');
  }
  return response.data;
}

/**
 * Delete project
 */
export async function deleteProject(projectId: string): Promise<void> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT, { projectId });
  const response = await api.delete<{ message: string }>(endpoint);
  if (!response.success) {
    throw new Error(response.message || 'Failed to delete project');
  }
}

/**
 * Upload scale for project
 */
export async function uploadProjectScale(
  projectId: string,
  scale: Scale,
): Promise<{ message: string }> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_SCALE, { projectId });
  const response = await api.post<{ message: string }>(endpoint, scale);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to upload scale');
  }
  return response.data;
}

/**
 * Get participants for project
 */
export async function getProjectParticipants(projectId: string): Promise<Participant[]> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_PARTICIPANTS, {
    projectId,
  });
  const response = await api.get<Participant[]>(endpoint);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch participants');
  }
  return response.data;
}

/**
 * Create participant for project
 */
export async function createParticipant(
  projectId: string,
  data: { demographics: Record<string, unknown>; status?: string },
): Promise<Participant> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_PARTICIPANTS, {
    projectId,
  });
  const response = await api.post<Participant>(endpoint, data);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create participant');
  }
  return response.data;
}

/**
 * Update participant
 */
export async function updateParticipant(
  projectId: string,
  participantId: string,
  data: Partial<Participant>,
): Promise<Participant> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_PARTICIPANT, {
    projectId,
    participantId,
  });
  const response = await api.put<Participant>(endpoint, data);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update participant');
  }
  return response.data;
}

/**
 * Delete participant
 */
export async function deleteParticipant(
  projectId: string,
  participantId: string,
): Promise<void> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_PARTICIPANT, {
    projectId,
    participantId,
  });
  const response = await api.delete<{ message: string }>(endpoint);
  if (!response.success) {
    throw new Error(response.message || 'Failed to delete participant');
  }
}

/**
 * Get interview guides for project
 */
export async function getProjectGuides(projectId: string): Promise<InterviewGuide[]> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_GUIDES, { projectId });
  const response = await api.get<InterviewGuide[]>(endpoint);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch guides');
  }
  return response.data;
}

/**
 * Create interview guide for project
 */
export async function createGuide(
  projectId: string,
  data: {
    surveyJson: Record<string, unknown>;
    interviewerNotes?: Record<string, string>;
  },
): Promise<InterviewGuide> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_GUIDES, { projectId });
  const response = await api.post<InterviewGuide>(endpoint, data);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create guide');
  }
  return response.data;
}

/**
 * Get documents for project
 */
export async function getProjectDocuments(projectId: string): Promise<Document[]> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_DOCUMENTS, { projectId });
  const response = await api.get<Document[]>(endpoint);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch documents');
  }
  return response.data;
}

/**
 * Upload document for project
 */
export async function uploadDocument(
  projectId: string,
  file: File,
  docType: 'concept' | 'support' = 'support',
): Promise<Document> {
  const endpoint = buildApiUrl(API_ENDPOINTS.COGDEBRIEF_PROJECT_DOCUMENTS, { projectId });
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('doc_type', docType);

  const response = await api.post<Document>(endpoint, formData);
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to upload document');
  }
  return response.data;
}
