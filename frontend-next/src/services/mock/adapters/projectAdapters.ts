import type { Project } from '@/types/AppData';

/**
 * Gets the project name by its ID
 * @param projectId Project ID
 * @param projects Array of projects
 * @returns Project name or default message
 */
export const getProjectName = (projectId: string | null, projects: Project[]): string => {
  if (!projectId) return 'No project';
  const project = projects.find(p => p.id === projectId);
  return project?.name || 'Unknown project';
};

/**
 * Gets the project by its ID
 * @param projectId Project ID
 * @param projects Array of projects
 * @returns Project or null
 */
export const getProjectById = (projectId: string | null, projects: Project[]): Project | null => {
  if (!projectId) return null;
  return projects.find(p => p.id === projectId) || null;
};
