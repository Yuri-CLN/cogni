import { logCacheAction } from '@/context/utils';
import * as localApi from '@/services/mock/api/localApi';
import type { ApiError } from '@/types/AppData';

interface UseDataManagementOptions {
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  refreshData: () => Promise<void>;
}

interface UseDataManagementReturn {
  loadDemoData: () => Promise<void>;
  resetToEmptyState: () => Promise<void>;
  clearAllData: () => Promise<void>;
  saveCurrentStateAsDemoData: () => Promise<void>;
  setSimulationConfig: (config: {
    delayMs?: number;
    errorRate?: number;
    serverDown?: boolean;
  }) => void;
}

export const useDataManagement = ({
  setLoading,
  setError,
  refreshData,
}: UseDataManagementOptions): UseDataManagementReturn => {
  const loadDemoData = async (): Promise<void> => {
    try {
      setLoading(true);
      await localApi.loadDemoData();
      await refreshData(); // This one needs refreshData since it's replacing all data
      logCacheAction('clear', 'all_caches', 'loaded demo data');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to load demo data');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetToEmptyState = async (): Promise<void> => {
    try {
      setLoading(true);
      await localApi.resetToEmptyState();
      await refreshData(); // This one needs refreshData since it's clearing all data
      logCacheAction('clear', 'all_caches', 'reset to empty state');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to reset to empty state');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearAllData = async (): Promise<void> => {
    try {
      setLoading(true);
      await localApi.clearAllData();
      await refreshData(); // This one needs refreshData since it's clearing all data
      logCacheAction('clear', 'all_caches', 'cleared all data');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to clear all data');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const saveCurrentStateAsDemoData = async (): Promise<void> => {
    try {
      setLoading(true);
      await localApi.saveCurrentStateAsDemoDataApi();
      logCacheAction('set', 'demo_data', 'saved current state as demo');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to save current state as demo data');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const setSimulationConfig = (config: {
    delayMs?: number;
    errorRate?: number;
    serverDown?: boolean;
  }): void => {
    localApi.setSimulationConfig(config);
    logCacheAction('set', 'simulation_config', `updated simulation settings`);
  };

  return {
    loadDemoData,
    resetToEmptyState,
    clearAllData,
    saveCurrentStateAsDemoData,
    setSimulationConfig,
  };
};
