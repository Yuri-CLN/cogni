import { useCallback, useState } from 'react';
import { logCacheAction } from '@/context/utils';
import * as localApi from '@/services/mock/api/localApi';
import type { AppStats } from '@/types/AppData';

interface UseAppStatsReturn {
  stats: AppStats;
  updateStats: () => Promise<void>;
}

export const useAppStats = (): UseAppStatsReturn => {
  const [stats, setStats] = useState<AppStats>({
    translationMemory: 0,
    projects: 0,
    files: 0,
  });

  // Update statistics when data changes
  const updateStats = useCallback(async () => {
    try {
      const response = await localApi.getAppStats();
      setStats(response.data);
      logCacheAction('set', 'app_stats', 'updated from API');
    } catch (err) {
      console.error('Error updating stats:', err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : typeof err === 'string'
            ? err
            : err !== null && err !== undefined && typeof err === 'object'
              ? JSON.stringify(err)
              : 'Unknown error';
      logCacheAction('miss', 'app_stats', `error: ${errorMessage}`);
    }
  }, []);

  return {
    stats,
    updateStats,
  };
};
