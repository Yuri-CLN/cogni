import { logCacheAction } from '@/context/utils';
import * as localApi from '@/services/mock/api/localApi';
import type {
  ApiError,
  AppData,
  CreateTranslationMemoryFileData,
  TranslationMemoryFile,
  UpdateTranslationMemoryFileData,
} from '@/types/AppData';

interface UseTranslationMemoryOptions {
  data: AppData;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  currentOrganizationId: string | null;
}

interface UseTranslationMemoryReturn {
  translationMemoryFiles: TranslationMemoryFile[];
  getTranslationMemoryFileById: (id: string) => Promise<TranslationMemoryFile>;
  createTranslationMemoryFile: (
    tmData: CreateTranslationMemoryFileData,
  ) => Promise<TranslationMemoryFile>;
  updateTranslationMemoryFile: (
    id: string,
    updates: UpdateTranslationMemoryFileData,
  ) => Promise<TranslationMemoryFile>;
  deleteTranslationMemoryFile: (id: string) => Promise<void>;
}

export const useTranslationMemory = ({
  data,
  setLoading,
  setError,
  currentOrganizationId,
}: UseTranslationMemoryOptions): UseTranslationMemoryReturn => {
  // Computed translation memory files value filtered by current organization
  const translationMemoryFiles = currentOrganizationId
    ? data.translationMemoryFiles.filter((tm) => tm.organizationId === currentOrganizationId)
    : [];

  const getTranslationMemoryFileById = async (id: string): Promise<TranslationMemoryFile> => {
    try {
      const response = await localApi.getTranslationMemoryFileById(id);
      logCacheAction('hit', `tm_file_${id}`, 'retrieved from API');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to get translation memory file');
      throw err;
    }
  };

  const createTranslationMemoryFile = async (
    tmData: CreateTranslationMemoryFileData,
  ): Promise<TranslationMemoryFile> => {
    try {
      setLoading(true);
      const response = await localApi.createTranslationMemoryFile(tmData);

      logCacheAction('clear', 'translation_memory', 'invalidated after create');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to create translation memory file');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateTranslationMemoryFile = async (
    id: string,
    updates: UpdateTranslationMemoryFileData,
  ): Promise<TranslationMemoryFile> => {
    try {
      setLoading(true);
      const response = await localApi.updateTranslationMemoryFile(id, updates);

      logCacheAction('clear', `tm_file_${id}`, 'invalidated after update');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to update translation memory file');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteTranslationMemoryFile = async (id: string): Promise<void> => {
    try {
      setLoading(true);
      await localApi.deleteTranslationMemoryFile(id);

      logCacheAction('clear', `tm_file_${id}`, 'invalidated after delete');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to delete translation memory file');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    translationMemoryFiles,
    getTranslationMemoryFileById,
    createTranslationMemoryFile,
    updateTranslationMemoryFile,
    deleteTranslationMemoryFile,
  };
};
