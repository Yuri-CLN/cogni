import type { Assignment, CustomStatusNode } from '@/types/AppData';

export interface BulkAssignmentCreateResponse {
  status?: string;
  message?: string;
  project_id?: number;
  created_count?: number;
  created_assignments?: Assignment[];
  assignments?: Assignment[];
  assignment?: Assignment;
  assignment_id?: number | string;
  [key: string]: unknown;
}

export interface ApiErrorResponse {
  detail?: string;
  message?: string;
  error?: string;
  [key: string]: unknown;
}

export type AssignmentWithExtendedStatus = Assignment & {
  custom_status?: string | CustomStatusNode | { id?: number; label?: string; name?: string };
};
