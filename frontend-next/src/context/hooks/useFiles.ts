import { logCacheAction } from '@/context/utils';
import * as localApi from '@/services/mock/api/localApi';
import type { ApiError, AppData, CreateFileData, File, UpdateFileData } from '@/types/AppData';

interface UseFilesOptions {
  data: AppData;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  currentOrganizationId: string | null;
}

interface UseFilesReturn {
  files: File[];
  getFileById: (id: string) => Promise<File>;
  createFile: (fileData: CreateFileData) => Promise<File>;
  updateFile: (id: string, updates: UpdateFileData) => Promise<File>;
  deleteFile: (id: string) => Promise<void>;
}

export const useFiles = ({
  data,
  setLoading,
  setError,
  currentOrganizationId,
}: UseFilesOptions): UseFilesReturn => {
  // Computed files value filtered by current organization
  const files = currentOrganizationId
    ? data.files.filter((f) => f.organizationId === currentOrganizationId)
    : [];

  const getFileById = async (id: string): Promise<File> => {
    try {
      const response = await localApi.getFileById(id);
      logCacheAction('hit', `file_${id}`, 'retrieved from API');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to get file');
      throw err;
    }
  };

  const createFile = async (fileData: CreateFileData): Promise<File> => {
    try {
      setLoading(true);
      const response = await localApi.createFile(fileData);

      logCacheAction('clear', 'files', 'invalidated after create');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to create file');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateFile = async (id: string, updates: UpdateFileData): Promise<File> => {
    try {
      setLoading(true);
      const response = await localApi.updateFile(id, updates);

      logCacheAction('clear', `file_${id}`, 'invalidated after update');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to update file');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteFile = async (id: string): Promise<void> => {
    try {
      setLoading(true);
      await localApi.deleteFile(id);

      logCacheAction('clear', `file_${id}`, 'invalidated after delete');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to delete file');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    files,
    getFileById,
    createFile,
    updateFile,
    deleteFile,
  };
};
