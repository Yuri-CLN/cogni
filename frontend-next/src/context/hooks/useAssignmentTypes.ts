import { useCallback, useEffect, useState } from 'react';
import { API_ENDPOINTS, ENABLE_HERMES_API } from '@/config/api';
import { api } from '@/lib/api';
import type { AssignmentType } from '@/types/AppData';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

export const useAssignmentTypes = () => {
  const [assignmentTypes, setAssignmentTypes] = useState<AssignmentType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAssignmentTypes = useCallback(async (): Promise<AssignmentType[]> => {
    // CogDebrief can run without Hermes API. Avoid requests to missing endpoints.
    if (!ENABLE_HERMES_API) {
      const fallbackTypes: AssignmentType[] = [
        {
          name: 'Document Parsing',
          key: 'Document Parsing',
          label: 'Document Parsing',
          value: 'assignment_document_parsing',
        },
        {
          name: 'Translation',
          key: 'Translation',
          label: 'Translation',
          value: 'assignment_translation',
        },
        {
          name: 'Translation & Scoring',
          key: 'Translation & Scoring',
          label: 'Translation & Scoring',
          value: 'assignment_translation_scoring',
        },
        {
          name: 'Translation Review',
          key: 'Translation Review',
          label: 'Translation Review',
          value: 'assignment_translation_review',
        },
        { name: 'Other', key: 'Other', label: 'Other', value: 'assignment_other' },
        {
          name: 'Translation Reconciliation',
          key: 'Translation Reconciliation',
          label: 'Translation Reconciliation',
          value: 'assignment_translation_reconciliation',
        },
        { name: 'Data ETL', key: 'Data ETL', label: 'Data ETL', value: 'assignment_data_etl' },
        { name: 'Delivery', key: 'Delivery', label: 'Delivery', value: 'assignment_delivery' },
      ];
      setAssignmentTypes(fallbackTypes);
      return fallbackTypes;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await api.get<{ assignment_types: unknown[] }>(
        API_ENDPOINTS.ASSIGNMENT_TYPES,
      );

      if (response.success && response.data?.assignment_types) {
        const types: AssignmentType[] = response.data.assignment_types
          .map((type): AssignmentType | null => {
            if (!isRecord(type)) return null;
            const name = typeof type.name === 'string' ? type.name : undefined;
            const key = typeof type.key === 'string' ? type.key : undefined;
            const label = typeof type.label === 'string' ? type.label : undefined;
            const value = typeof type.value === 'string' ? type.value : undefined;
            const id =
              typeof type.id === 'number'
                ? type.id
                : typeof type.id === 'string'
                  ? Number(type.id)
                  : undefined;

            return {
              name: name || label || key || value || '',
              key: name || key || '',
              label: name || label || '',
              value: value || '',
              id: Number.isFinite(id) ? id : 0,
            };
          })
          .filter((t): t is AssignmentType => t !== null && t.key !== '' && t.label !== '');
        setAssignmentTypes(types);
        return types;
      }

      return [];
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch assignment types';
      setError(errorMessage);
      console.error('Error fetching assignment types:', err);

      // Return fallback assignment types
      const fallbackTypes: AssignmentType[] = [
        {
          name: 'Document Parsing',
          key: 'Document Parsing',
          label: 'Document Parsing',
          value: 'assignment_document_parsing',
        },
        {
          name: 'Translation',
          key: 'Translation',
          label: 'Translation',
          value: 'assignment_translation',
        },
        {
          name: 'Translation & Scoring',
          key: 'Translation & Scoring',
          label: 'Translation & Scoring',
          value: 'assignment_translation_scoring',
        },
        {
          name: 'Translation Review',
          key: 'Translation Review',
          label: 'Translation Review',
          value: 'assignment_translation_review',
        },
        { name: 'Other', key: 'Other', label: 'Other', value: 'assignment_other' },
        {
          name: 'Translation Reconciliation',
          key: 'Translation Reconciliation',
          label: 'Translation Reconciliation',
          value: 'assignment_translation_reconciliation',
        },
        { name: 'Data ETL', key: 'Data ETL', label: 'Data ETL', value: 'assignment_data_etl' },
        { name: 'Delivery', key: 'Delivery', label: 'Delivery', value: 'assignment_delivery' },
      ];
      setAssignmentTypes(fallbackTypes);
      return fallbackTypes;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAssignmentTypes = useCallback(async (): Promise<void> => {
    await getAssignmentTypes();
  }, [getAssignmentTypes]);

  useEffect(() => {
    getAssignmentTypes();
  }, [getAssignmentTypes]);

  return {
    assignmentTypes,
    assignmentTypesLoading: loading,
    error,
    getAssignmentTypes,
    refreshAssignmentTypes,
  };
};
