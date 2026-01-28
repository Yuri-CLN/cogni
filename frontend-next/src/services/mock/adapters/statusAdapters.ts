// Common adapters for statuses

export type AppFileStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
export type AppProjectStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';
export type UIFileStatus = 'TODO' | 'DONE' | 'ERROR' | 'PROCESSING' | 'WARNING';

/**
 * Adapter for file statuses
 * Converts statuses from our system to UI component statuses
 */
export const adaptFileStatus = (status: AppFileStatus): UIFileStatus => {
  switch (status) {
    case 'TODO': return 'TODO';
    case 'IN_PROGRESS': return 'PROCESSING';
    case 'COMPLETED': return 'DONE';
    default: return 'TODO';
  }
};

/**
 * Adapter for project statuses
 * Converts statuses from our system to UI component statuses
 */
export const adaptProjectStatus = (status: AppProjectStatus): UIFileStatus => {
  switch (status) {
    case 'TODO': return 'TODO';
    case 'IN_PROGRESS': return 'PROCESSING';
    case 'COMPLETED': return 'DONE';
    case 'ARCHIVED': return 'WARNING';
    default: return 'TODO';
  }
};

/**
 * Adapter for Translation Memory file statuses
 * Uses the same mapping as regular files
 */
export const adaptTranslationMemoryStatus = adaptFileStatus; 
