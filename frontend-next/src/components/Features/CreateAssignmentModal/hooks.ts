import {
  IconArrowBack,
  IconArrowBackUpDouble,
  IconArrowsJoin2,
  IconDatabase,
  IconEyeCheck,
  IconFileCheck,
  IconLanguageKatakana,
  IconTextScan2,
  IconTransfer,
} from '@tabler/icons-react';
import type { AssignmentTypeOption } from './types';

export const useAssignmentTypesWithIcons = (
  assignmentTypes: Array<{ value: string; label: string }>,
): AssignmentTypeOption[] => {
  const iconByType: Partial<Record<string, AssignmentTypeOption['icon']>> = {
    assignment_document_parsing: IconTextScan2,
    assignment_translation: IconLanguageKatakana,
    assignment_translation_review: IconEyeCheck,
    assignment_translation_reconciliation: IconArrowsJoin2,
    assignment_data_etl: IconDatabase,
    assignment_backward_resolution: IconArrowBackUpDouble,
    assignment_backward_translation: IconArrowBack,
    assignment_backward_review: IconTransfer,
  };

  return assignmentTypes
    .filter(
      (type) =>
        type.value === 'assignment_document_parsing' ||
        type.value === 'assignment_translation' ||
        type.value === 'assignment_translation_review' ||
        type.value === 'assignment_translation_reconciliation' ||
        type.value === 'assignment_data_etl' ||
        type.value === 'assignment_backward_resolution' ||
        type.value === 'assignment_backward_translation' ||
        type.value === 'assignment_backward_review',
    )
    .map((type) => {
      const icon = iconByType[type.value] ?? IconFileCheck;
      return { ...type, icon };
    });
};
