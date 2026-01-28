import {
  clearStorageData,
  initializeDemoData,
  initializeEmptyData,
  readDataFromStorage,
  saveCurrentStateAsDemoData,
  writeDataToStorage,
} from '../localStorage';

import {
  addItemToArray,
  calculateStats,
  findById,
  generateId,
  getCurrentTimestamp,
  removeItemFromArray,
  simulateDelay,
  simulateRandomError,
  updateItemInArray,
} from '@/services/mock';
import type {
  ApiError,
  ApiResponse,
  AppData,
  AppStats,
  CreateFileData,
  CreateOrganizationData,
  CreateProjectData,
  CreateTranslationMemoryFileData,
  File,
  Organization,
  Project,
  TranslationMemoryFile,
  UpdateFileData,
  UpdateOrganizationData,
  UpdateProjectData,
  UpdateTranslationMemoryFileData,
} from '@/types/AppData';

// Simulation settings
interface SimulationConfig {
  delayMs: number;
  errorRate: number;
  serverDown: boolean;
}

let simulationConfig: SimulationConfig = {
  delayMs: 500,
  errorRate: 0,
  serverDown: false,
};

// Simulation control
export const setSimulationConfig = (config: Partial<SimulationConfig>): void => {
  simulationConfig = { ...simulationConfig, ...config };
};

export const getSimulationConfig = (): SimulationConfig => {
  return { ...simulationConfig };
};

// Base function for simulating API request
const simulateApiCall = async <T>(
  operation: () => T,
  operationName: string = 'API call',
): Promise<ApiResponse<T>> => {
  // Simulate delay
  await simulateDelay(simulationConfig.delayMs);

  // Check for "server unavailable"
  if (simulationConfig.serverDown) {
    throw {
      status: 503,
      message: 'Service Unavailable',
      code: 'SERVICE_UNAVAILABLE',
    } as ApiError;
  }

  // Simulate random errors
  if (simulateRandomError(simulationConfig.errorRate)) {
    throw {
      status: 500,
      message: `Internal Server Error during ${operationName}`,
      code: 'INTERNAL_ERROR',
    } as ApiError;
  }

  try {
    const result = operation();
    return {
      data: result,
      status: 200,
      message: 'Success',
    };
  } catch (error) {
    throw error;
  }
};

// =============================================================================
// ORGANIZATIONS API
// =============================================================================

export const getOrganizations = async (): Promise<ApiResponse<Organization[]>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    return data.organizationsCache?.organizations || [];
  }, 'getOrganizations');
};

export const getOrganizationById = async (id: string): Promise<ApiResponse<Organization>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const organizations = data.organizationsCache?.organizations || [];
    const organization = findById(organizations, id);

    if (!organization) {
      throw {
        status: 404,
        message: 'Organization not found',
        code: 'ORGANIZATION_NOT_FOUND',
      } as ApiError;
    }

    return organization;
  }, 'getOrganizationById');
};

export const createOrganization = async (
  orgData: CreateOrganizationData,
): Promise<ApiResponse<Organization>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const now = getCurrentTimestamp();

    const newOrganization: Organization = {
      id: generateId('org'),
      ...orgData,
      createdAt: now,
      updatedAt: now,
    };

    const currentOrganizations = data.organizationsCache?.organizations || [];
    const currentOrgId =
      data.organizationsCache?.currentOrganizationId != null
        ? data.organizationsCache.currentOrganizationId
        : newOrganization.id;

    const updatedData: AppData = {
      ...data,
      organizationsCache: {
        organizations: addItemToArray(currentOrganizations, newOrganization),
        currentOrganizationId: currentOrgId,
        timestamp: data.organizationsCache?.timestamp || Date.now(),
      },
    };

    writeDataToStorage(updatedData);
    return newOrganization;
  }, 'createOrganization');
};

export const updateOrganization = async (
  id: string,
  updates: UpdateOrganizationData,
): Promise<ApiResponse<Organization>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const organizations = data.organizationsCache?.organizations || [];
    const organization = findById(organizations, id);

    if (!organization) {
      throw {
        status: 404,
        message: 'Organization not found',
        code: 'ORGANIZATION_NOT_FOUND',
      } as ApiError;
    }

    const updatedOrganizations = updateItemInArray(organizations, id, updates);
    const updatedData: AppData = {
      ...data,
      organizationsCache: {
        organizations: updatedOrganizations,
        currentOrganizationId: data.organizationsCache?.currentOrganizationId || null,
        timestamp: data.organizationsCache?.timestamp || Date.now(),
      },
    };

    writeDataToStorage(updatedData);
    return updatedOrganizations.find((org) => org.id === id)!;
  }, 'updateOrganization');
};

export const deleteOrganization = async (id: string): Promise<ApiResponse<void>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const organizations = data.organizationsCache?.organizations || [];
    const organization = findById(organizations, id);

    if (!organization) {
      throw {
        status: 404,
        message: 'Organization not found',
        code: 'ORGANIZATION_NOT_FOUND',
      } as ApiError;
    }

    const currentOrgId = data.organizationsCache?.currentOrganizationId;
    const updatedData: AppData = {
      ...data,
      organizationsCache: {
        organizations: removeItemFromArray(organizations, id),
        currentOrganizationId: currentOrgId === id ? null : currentOrgId || null,
        timestamp: data.organizationsCache?.timestamp || Date.now(),
      },
      // Also remove related data - clear projects cache if it was for this org
      projectsCache: data.projectsCache?.organizationId === id ? undefined : data.projectsCache,
      files: data.files.filter((f) => f.organizationId !== id),
      translationMemoryFiles: data.translationMemoryFiles.filter((tm) => tm.organizationId !== id),
    };

    writeDataToStorage(updatedData);
  }, 'deleteOrganization');
};

// =============================================================================
// PROJECTS API
// =============================================================================

export const getProjects = async (organizationId?: string): Promise<ApiResponse<Project[]>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const currentOrgId = organizationId || data.organizationsCache?.currentOrganizationId;

    if (!currentOrgId) {
      return [];
    }

    // Use projectsCache if available and matches organization
    if (data.projectsCache && data.projectsCache.organizationId === currentOrgId) {
      return data.projectsCache.projects;
    }

    return [];
  }, 'getProjects');
};

export const getProjectById = async (id: string): Promise<ApiResponse<Project>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();

    // Check projects cache
    if (data.projectsCache?.projects) {
      const project = data.projectsCache.projects.find((p) => p.id === id);
      if (project) {
        return project;
      }
    }

    throw {
      status: 404,
      message: 'Project not found',
      code: 'PROJECT_NOT_FOUND',
    } as ApiError;
  }, 'getProjectById');
};

export const createProject = async (
  projectData: CreateProjectData,
): Promise<ApiResponse<Project>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const now = getCurrentTimestamp();

    const newProject: Project = {
      id: generateId('proj'),
      ...projectData,
      createdAt: now,
      updatedAt: now,
    };

    const updatedData: AppData = {
      ...data,
      // Legacy mock API - no longer storing projects directly
    };

    writeDataToStorage(updatedData);
    return newProject;
  }, 'createProject');
};

export const updateProject = async (
  id: string,
  updates: UpdateProjectData,
): Promise<ApiResponse<Project>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const project = data.projectsCache?.projects?.find((p) => p.id === id);

    if (!project) {
      throw {
        status: 404,
        message: 'Project not found',
        code: 'PROJECT_NOT_FOUND',
      } as ApiError;
    }

    const updatedProjects =
      data.projectsCache?.projects?.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: getCurrentTimestamp() } : p,
      ) || [];

    const updatedData: AppData = {
      ...data,
      projectsCache: data.projectsCache
        ? {
            ...data.projectsCache,
            projects: updatedProjects,
          }
        : undefined,
    };

    writeDataToStorage(updatedData);
    return updatedProjects.find((p) => p.id === id)!;
  }, 'updateProject');
};

export const deleteProject = async (id: string): Promise<ApiResponse<void>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const project = data.projectsCache?.projects?.find((p) => p.id === id);

    if (!project) {
      throw {
        status: 404,
        message: 'Project not found',
        code: 'PROJECT_NOT_FOUND',
      } as ApiError;
    }

    const updatedData: AppData = {
      ...data,
      projectsCache: data.projectsCache
        ? {
            ...data.projectsCache,
            projects: data.projectsCache.projects.filter((p) => p.id !== id),
          }
        : undefined,
      // Update files, removing project association
      files: data.files.map((f) =>
        f.projectId === id ? { ...f, projectId: null, updatedAt: getCurrentTimestamp() } : f,
      ),
    };

    writeDataToStorage(updatedData);
  }, 'deleteProject');
};

// =============================================================================
// FILES API
// =============================================================================

export const getFiles = async (
  organizationId?: string,
  projectId?: string,
): Promise<ApiResponse<File[]>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const currentOrgId = organizationId || data.organizationsCache?.currentOrganizationId;

    if (!currentOrgId) {
      return [];
    }

    let files = data.files.filter((f) => f.organizationId === currentOrgId);

    if (projectId !== undefined) {
      files = files.filter((f) => f.projectId === projectId);
    }

    return files;
  }, 'getFiles');
};

export const getFileById = async (id: string): Promise<ApiResponse<File>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const file = findById(data.files, id);

    if (!file) {
      throw {
        status: 404,
        message: 'File not found',
        code: 'FILE_NOT_FOUND',
      } as ApiError;
    }

    return file;
  }, 'getFileById');
};

export const createFile = async (fileData: CreateFileData): Promise<ApiResponse<File>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const now = getCurrentTimestamp();

    const newFile: File = {
      id: generateId('file'),
      ...fileData,
      createdAt: now,
      updatedAt: now,
    };

    const updatedData: AppData = {
      ...data,
      files: addItemToArray(data.files, newFile),
    };

    writeDataToStorage(updatedData);
    return newFile;
  }, 'createFile');
};

export const updateFile = async (
  id: string,
  updates: UpdateFileData,
): Promise<ApiResponse<File>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const file = findById(data.files, id);

    if (!file) {
      throw {
        status: 404,
        message: 'File not found',
        code: 'FILE_NOT_FOUND',
      } as ApiError;
    }

    const updatedFiles = updateItemInArray(data.files, id, updates);
    const updatedData: AppData = {
      ...data,
      files: updatedFiles,
    };

    writeDataToStorage(updatedData);
    return findById(updatedFiles, id)!;
  }, 'updateFile');
};

export const deleteFile = async (id: string): Promise<ApiResponse<void>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const file = findById(data.files, id);

    if (!file) {
      throw {
        status: 404,
        message: 'File not found',
        code: 'FILE_NOT_FOUND',
      } as ApiError;
    }

    const updatedData: AppData = {
      ...data,
      files: removeItemFromArray(data.files, id),
    };

    writeDataToStorage(updatedData);
  }, 'deleteFile');
};

// =============================================================================
// TRANSLATION MEMORY FILES API
// =============================================================================

export const getTranslationMemoryFiles = async (
  organizationId?: string,
): Promise<ApiResponse<TranslationMemoryFile[]>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const currentOrgId = organizationId || data.organizationsCache?.currentOrganizationId;

    if (!currentOrgId) {
      return [];
    }

    return data.translationMemoryFiles.filter((tm) => tm.organizationId === currentOrgId);
  }, 'getTranslationMemoryFiles');
};

export const getTranslationMemoryFileById = async (
  id: string,
): Promise<ApiResponse<TranslationMemoryFile>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const tmFile = findById(data.translationMemoryFiles, id);

    if (!tmFile) {
      throw {
        status: 404,
        message: 'Translation Memory file not found',
        code: 'TM_FILE_NOT_FOUND',
      } as ApiError;
    }

    return tmFile;
  }, 'getTranslationMemoryFileById');
};

export const createTranslationMemoryFile = async (
  tmData: CreateTranslationMemoryFileData,
): Promise<ApiResponse<TranslationMemoryFile>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const now = getCurrentTimestamp();

    const newTmFile: TranslationMemoryFile = {
      id: generateId('tm'),
      ...tmData,
      createdAt: now,
      updatedAt: now,
    };

    const updatedData: AppData = {
      ...data,
      translationMemoryFiles: addItemToArray(data.translationMemoryFiles, newTmFile),
    };

    writeDataToStorage(updatedData);
    return newTmFile;
  }, 'createTranslationMemoryFile');
};

export const updateTranslationMemoryFile = async (
  id: string,
  updates: UpdateTranslationMemoryFileData,
): Promise<ApiResponse<TranslationMemoryFile>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const tmFile = findById(data.translationMemoryFiles, id);

    if (!tmFile) {
      throw {
        status: 404,
        message: 'Translation Memory file not found',
        code: 'TM_FILE_NOT_FOUND',
      } as ApiError;
    }

    const updatedTmFiles = updateItemInArray(data.translationMemoryFiles, id, updates);
    const updatedData: AppData = {
      ...data,
      translationMemoryFiles: updatedTmFiles,
    };

    writeDataToStorage(updatedData);
    return findById(updatedTmFiles, id)!;
  }, 'updateTranslationMemoryFile');
};

export const deleteTranslationMemoryFile = async (id: string): Promise<ApiResponse<void>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const tmFile = findById(data.translationMemoryFiles, id);

    if (!tmFile) {
      throw {
        status: 404,
        message: 'Translation Memory file not found',
        code: 'TM_FILE_NOT_FOUND',
      } as ApiError;
    }

    const updatedData: AppData = {
      ...data,
      translationMemoryFiles: removeItemFromArray(data.translationMemoryFiles, id),
    };

    writeDataToStorage(updatedData);
  }, 'deleteTranslationMemoryFile');
};

// =============================================================================
// UTILITY API
// =============================================================================

export const getAppStats = async (organizationId?: string): Promise<ApiResponse<AppStats>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const currentOrgId = organizationId || data.organizationsCache?.currentOrganizationId;

    if (!currentOrgId) {
      return {
        translationMemory: 0,
        projects: 0,
        files: 0,
      };
    }

    return calculateStats(data);
  }, 'getAppStats');
};

export const getCurrentOrganization = async (): Promise<ApiResponse<Organization | null>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const currentOrgId = data.organizationsCache?.currentOrganizationId;

    if (!currentOrgId) {
      return null;
    }

    const organizations = data.organizationsCache?.organizations || [];
    const organization = findById(organizations, currentOrgId);
    return organization || null;
  }, 'getCurrentOrganization');
};

export const setCurrentOrganization = async (
  organizationId: string | null,
): Promise<ApiResponse<void>> => {
  return simulateApiCall(() => {
    const data = readDataFromStorage();
    const organizations = data.organizationsCache?.organizations || [];

    if (organizationId && !findById(organizations, organizationId)) {
      throw {
        status: 404,
        message: 'Organization not found',
        code: 'ORGANIZATION_NOT_FOUND',
      } as ApiError;
    }

    const updatedData: AppData = {
      ...data,
      organizationsCache: data.organizationsCache
        ? {
            ...data.organizationsCache,
            currentOrganizationId: organizationId,
          }
        : {
            organizations: [],
            currentOrganizationId: organizationId,
            timestamp: Date.now(),
          },
    };

    writeDataToStorage(updatedData);
  }, 'setCurrentOrganization');
};

export const getAllData = async (): Promise<ApiResponse<AppData>> => {
  return simulateApiCall(() => {
    return readDataFromStorage();
  }, 'getAllData');
};

export const resetToEmptyState = async (): Promise<ApiResponse<AppData>> => {
  return simulateApiCall(() => {
    return initializeEmptyData();
  }, 'resetToEmptyState');
};

export const loadDemoData = async (): Promise<ApiResponse<AppData>> => {
  return simulateApiCall(() => {
    return initializeDemoData();
  }, 'loadDemoData');
};

export const clearAllData = async (): Promise<ApiResponse<AppData>> => {
  return simulateApiCall(() => {
    return clearStorageData();
  }, 'clearAllData');
};

export const saveCurrentStateAsDemoDataApi = async (): Promise<
  ApiResponse<{ success: boolean; message: string }>
> => {
  return simulateApiCall(() => {
    const result = saveCurrentStateAsDemoData();

    if (result.success) {
      return {
        success: true,
        message:
          'Current state has been saved as new demo data. The TypeScript file has been downloaded.',
      };
    } else {
      throw new Error(result.error || 'Failed to save demo data');
    }
  }, 'saveCurrentStateAsDemoData');
};
