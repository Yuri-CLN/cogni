import type { AppData, AppStats } from '@/types/AppData';

// Unique ID generation
export const generateId = (prefix: string = ''): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return prefix ? `${prefix}-${timestamp}-${random}` : `${timestamp}-${random}`;
};

// Get current time in ISO format
export const getCurrentTimestamp = (): string => {
  return new Date().toISOString();
};

// Simulate delay for network requests
export const simulateDelay = (ms: number = 500): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Simulate random errors
export const simulateRandomError = (errorRate: number = 0.1): boolean => {
  return Math.random() < errorRate;
};

// Data validation
export const validateAppData = (data: unknown): data is AppData => {
  if (!data || typeof data !== 'object' || data === null) {
    return false;
  }

  const obj = data as Record<string, unknown>;

  return (
    Array.isArray(obj.files) &&
    Array.isArray(obj.translationMemoryFiles) &&
    (obj.locales === undefined || (
      typeof obj.locales === 'object' &&
      obj.locales !== null &&
      Array.isArray((obj.locales as Record<string, unknown>).locales) &&
      typeof (obj.locales as Record<string, unknown>).timestamp === 'number'
    )) &&
    (obj.organizationsCache === undefined || (
      typeof obj.organizationsCache === 'object' &&
      obj.organizationsCache !== null &&
      Array.isArray((obj.organizationsCache as Record<string, unknown>).organizations) &&
      typeof (obj.organizationsCache as Record<string, unknown>).timestamp === 'number' &&
      ((obj.organizationsCache as Record<string, unknown>).currentOrganizationId === null || typeof (obj.organizationsCache as Record<string, unknown>).currentOrganizationId === 'string')
    )) &&
    (obj.projectsCache === undefined || (
      typeof obj.projectsCache === 'object' &&
      obj.projectsCache !== null &&
      Array.isArray((obj.projectsCache as Record<string, unknown>).projects) &&
      typeof (obj.projectsCache as Record<string, unknown>).timestamp === 'number' &&
      typeof (obj.projectsCache as Record<string, unknown>).organizationId === 'string'
    )) &&
    (obj.assignmentsCache === undefined || (
      typeof obj.assignmentsCache === 'object' &&
      obj.assignmentsCache !== null &&
      typeof (obj.assignmentsCache as Record<string, unknown>).assignments === 'object'
    )) &&
    (obj.communicationsCache === undefined || (
      typeof obj.communicationsCache === 'object' &&
      obj.communicationsCache !== null &&
      typeof (obj.communicationsCache as Record<string, unknown>).communications === 'object'
    ))
  );
};

// Calculate statistics
export const calculateStats = (data: AppData): AppStats => {
  const currentOrgId = data.organizationsCache?.currentOrganizationId;

  if (!currentOrgId) {
    return {
      translationMemory: 0,
      projects: 0,
      files: 0,
    };
  }

  const orgProjects = data.projectsCache?.projects?.filter(p => p.organizationId === currentOrgId) || [];
  const orgFiles = data.files.filter(f => f.organizationId === currentOrgId);
  const orgTmFiles = data.translationMemoryFiles.filter(tm => tm.organizationId === currentOrgId);

  return {
    translationMemory: orgTmFiles.length,
    projects: orgProjects.length,
    files: orgFiles.length,
  };
};

// Filter data by organization
export const filterDataByOrganization = (data: AppData, organizationId: string) => {
  return {
    ...data,
    projectsCache: data.projectsCache ? {
      ...data.projectsCache,
      projects: data.projectsCache.projects.filter(p => p.organizationId === organizationId)
    } : undefined,
    files: data.files.filter(f => f.organizationId === organizationId),
    translationMemoryFiles: data.translationMemoryFiles.filter(tm => tm.organizationId === organizationId),
  };
};

// Find item by ID
export const findById = <T extends { id: string }>(items: T[], id: string): T | undefined => {
  return items.find(item => item.id === id);
};

// Update item in array
export const updateItemInArray = <T extends { id: string; updatedAt: string }>(
  items: T[],
  id: string,
  updates: Partial<Omit<T, 'id' | 'updatedAt'>>
): T[] => {
  return items.map(item =>
    item.id === id
      ? { ...item, ...updates, updatedAt: getCurrentTimestamp() }
      : item
  );
};

// Remove item from array
export const removeItemFromArray = <T extends { id: string }>(
  items: T[],
  id: string
): T[] => {
  return items.filter(item => item.id !== id);
};

// Add item to array
export const addItemToArray = <T>(items: T[], newItem: T): T[] => {
  return [...items, newItem];
};
