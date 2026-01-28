import type { Assignment, LocaleOption } from '@/types/AppData';

// Unified backend workflow structure for ALL assignments
export interface BatchEditAssignmentData {
  id: number | null;
  assigned_resource_id: number | string | null;
  assignment_type: string;
  source_locale: string | null;
  target_locale: string | null;
  target_date: string | null;
  present: boolean;
  // Backend workflow structure (used for both existing and new)
  order: number;
  communication_ticket: { id: number; type: string } | null;
  linked_tickets: Array<{ id: number; type: string; connection: string }>;
  file_id: number | null;
  title: string;
  description: string;
  target_languages?: string[];
  /**
   * UpdatingDataset uses dynamic field updates (row[field] = value).
   * Add an index signature so this model is compatible with Record<string, unknown>.
   */
  [key: string]: unknown;
}

export interface BatchEditAssignmentsProps {
  assignments: Assignment[];
  onClose: () => void;
  onSave: (updatedAssignments: BatchEditAssignmentData[]) => void;
}

// Type for file from files_to_translate
export interface FileToTranslate {
  id: number;
  file_uuid?: string;
  file_name: string;
  file_size: number;
  file_type: string;
  word_count?: number;
  source_language: string;
  target_languages: string[];
  methodology: string;
}

// Locale objects in this feature come from AppData LocalesCache (`LocaleOption[]`).
// Keep it 1:1 with the canonical type to avoid incompatible type predicates.
export type Locale = LocaleOption;

// Type for inbound_file from assignment
export interface InboundFile {
  id: number;
  file_name?: string;
  [key: string]: unknown;
}

// Type for AI addition request assignment
export interface AIAdditionAssignment {
  id: number | string;
  order?: number;
  assignment_type: string;
  target_locale: string | null;
  source_locale: string | null;
  assigned_resource_id?: number | string | null;
  title?: string;
  description?: string;
  target_date?: string | null;
  file_id?: number | null;
  aux_order?: number | null;
  aux_commorder?: number | null;
  aux_linkorder?: number | null;
  communication_ticket?: { id: number; type: string } | null;
  linked_tickets?: Array<{ id: number; type: string; connection: string }>;
  present?: boolean;
  share_ticket_id?: number | null;
  status?: string;
  due_date?: string | null;
  parent_project_id?: number;
  created_at?: string;
  updated_at?: string;
}

// Type for AI update request assignment
export interface AIUpdateAssignment {
  assignment_id: number | string;
  [key: string]: unknown;
}

// Type for assignment addition (from formattedAdditions)
export interface AssignmentAddition {
  title: string;
  description: string;
  assignment_type: string;
  source_locale: string | null;
  target_locale: string | null;
  target_languages: string[];
  target_date: string | null;
  resource_id: number | string | null;
  file_id: number | null;
  linked_tickets: Array<{ id: number; type: string; connection: string }>;
  communication_ticket: { id: number; type: string } | null;
  order: number;
}

// Type for workflow assignment
export interface WorkflowAssignment {
  order: number;
  assignment_type: string;
  source_locale: string | number;
  target_locale: string | number;
  title: string;
  description: string;
  file_id?: number | null;
  communication_ticket?: { id: number; type: string } | null;
  linked_tickets?: Array<{ id: number; type: string; connection: string }>;
  target_languages?: string[];
}

// Type for linked ticket
export interface LinkedTicket {
  id: number;
  type: string;
  connection?: string;
}
