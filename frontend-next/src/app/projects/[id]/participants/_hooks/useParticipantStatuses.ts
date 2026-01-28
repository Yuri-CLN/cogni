'use client';

import type { CustomStatus } from '@/types/AppData';

/**
 * Hook to get participant statuses as CustomStatus array for StatusSelector
 */
export function useParticipantStatuses(): CustomStatus[] {
  return [
    {
      name: 'draft',
      agent_label: 'Draft',
      value: 'draft',
    },
    {
      name: 'approved',
      agent_label: 'Approved',
      value: 'approved',
    },
    {
      name: 'archived',
      agent_label: 'Archived',
      value: 'archived',
    },
    {
      name: 'enrolled',
      agent_label: 'Enrolled',
      value: 'enrolled',
    },
    {
      name: 'interviewed',
      agent_label: 'Interviewed',
      value: 'interviewed',
    },
    {
      name: 'study_completed',
      agent_label: 'Study Completed',
      value: 'study completed', // Keep original value format for API
    },
  ];
}
