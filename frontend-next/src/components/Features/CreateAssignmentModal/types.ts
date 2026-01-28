import type { Assignment, GroupedCommunications, Project } from '@/types/AppData';
import type { AppIcon } from '@/types/icons';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

export interface CommunicationTicket {
  id: number;
  subject: string;
  ticket_type: string;
  status: string;
}

export interface LinkedTicket {
  id: number | string;
}

export interface AssignmentPayload extends Record<string, unknown> {
  assignment_type?: string;
  source_locale?: string | null;
  target_locale?: string | null;
  target_date?: string | null;
  resource_id?: number | null;
  file_id?: number | null;
  parsingTicketId?: string;
  linkedTickets?: string[];
  linkedTranslationAssignments?: string[];
  backwardResolutionId?: string;
  linked_tickets?: LinkedTicket[];
  assignedResourceId?: string;
  assignmentType?: string;
  sourceLocale?: string;
  targetLocale?: string;
  targetDate?: string;
  inputFileReference?: string;
  sourceAssignmentId?: string;
  communicationLog?: string;
  shareTicketId?: string;
  parameters?: string;
  [key: string]: unknown;
}

export interface AssignmentTypeOption {
  value: string;
  label: string;
  icon: AppIcon;
}

export interface CreateAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => void;
  projectFiles: Array<{
    id: string;
    file_name?: string;
    name?: string;
    attachment_id?: number;
    [key: string]: unknown;
  }>;
  loadingFiles: boolean;
  projectId: string;
  // New props: data from page instead of cache
  project?: Pick<Project, 'id' | 'name' | 'translate' | 'parameters'>;
  projectAssignments?: Assignment[];
  communications?: GroupedCommunications | null;
}
