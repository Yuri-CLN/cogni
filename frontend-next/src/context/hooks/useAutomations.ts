import { useCallback, useState } from 'react';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

interface UseAutomationsReturn {
  automations: unknown[];
  automationsLoading: boolean;
  loadAutomations: () => Promise<void>;
}

export const useAutomations = (): UseAutomationsReturn => {
  const [automations, setAutomations] = useState<unknown[]>([]);
  const [automationsLoading, setAutomationsLoading] = useState<boolean>(false);

  const loadAutomations = useCallback(async (): Promise<void> => {
    if (automationsLoading || automations.length > 0) return;

    console.log('🤖 Loading automations...');
    setAutomationsLoading(true);

    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTOMATIONS));

      if (!response.ok) {
        throw new Error(`Failed to fetch automations: ${response.status}`);
      }

      const result: unknown = await response.json();

      const parsedAutomations =
        isRecord(result) && Array.isArray(result.automations)
          ? (result.automations as unknown[])
          : [];

      if (parsedAutomations.length > 0) {
        setAutomations(parsedAutomations);
        console.log(`✅ Automations loaded: ${parsedAutomations.length} items`);
      }
    } catch (error) {
      console.error('❌ Error loading automations:', error);
    } finally {
      setAutomationsLoading(false);
    }
  }, [automationsLoading, automations.length]);

  return {
    automations,
    automationsLoading,
    loadAutomations,
  };
};
