import type { AppStats, File, Project, TranslationMemoryFile } from '@/types/AppData';

// Adapters for converting new types to legacy formats

// Adapter for projects
export const adaptProjectsForLegacy = (projects: Project[]) => {
  return projects.map(project => ({
    id: parseInt(project.id.replace('proj-', '')) || 1,
    name: project.name,
    status: project.status,
    files: project.filesCount,
    filesLabel: `${project.filesCount} files`,
    lastChange: project.lastChange,
    translate: project.translate,
  }));
};

// Adapter for files
export const adaptFilesForLegacy = (files: File[]) => {
  return files.map(file => ({
    id: parseInt(file.id.replace('file-', '')) || 1,
    name: file.name,
    project: 'Project name', // Can be improved by getting the project name by projectId
    status: file.status,
    size: file.size,
    type: file.mimeType,
    extension: file.extension,
    date: file.date,
    tags: file.tags,
  }));
};

// Adapter for TM files
export const adaptTMFilesForLegacy = (tmFiles: TranslationMemoryFile[]) => {
  return tmFiles.map(tmFile => ({
    id: parseInt(tmFile.id.replace('tm-', '')) || 1,
    name: tmFile.name,
    status: tmFile.status,
    size: tmFile.size,
    type: tmFile.mimeType,
    extension: tmFile.extension,
    date: tmFile.date,
    tags: tmFile.tags,
  }));
};

// Adapter for statistics
export const adaptStatsForLegacy = (stats: AppStats) => {
  return {
    translationMemory: stats.translationMemory,
    projects: stats.projects,
    files: stats.files,
  };
};

// Adapter for simple projects (for the main section)
export const adaptProjectsForHomeSection = (projects: Project[]) => {
  return projects.map(project => ({
    name: project.name,
  }));
};
