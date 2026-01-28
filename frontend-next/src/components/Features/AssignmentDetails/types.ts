import type { Assignment, Comment, CommentAttachment } from '@/types/AppData';

export interface AssignmentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: Assignment | null;
  projectId?: string | number;
  onAssignmentUpdate?: (updatedAssignment: Assignment) => void;
}

export interface AssignmentUpdateData {
  status?: string;
  custom_status_id?: number;
  resource?: number;
  target_date?: string;
}

export type AssignmentTab = 'details' | 'actions' | 'comments' | 'issues';

export interface FileInfo {
  name: string | null;
  url: string | null;
}

export interface FilesBySource {
  [key: string]: {
    files: Array<CommentAttachment & { commentDate?: string }>;
    title?: string;
    assignmentData?: Assignment;
  };
}

export interface FilesByAssignment {
  [key: string]: {
    assignment: Assignment;
    assignmentTitle: string;
    attachments: CommentAttachment[];
  };
}

export interface UseAssignmentCommentsResult {
  assignmentComments: Comment[];
  handleSendComment: (message: string, attachments?: File[]) => Promise<void>;
}

export interface UseCommunicationLogResult {
  communicationLogComments: Comment[];
  communicationLogLoading: boolean;
  handleSendComment: (message: string, attachments?: File[]) => Promise<void>;
}

export interface UseAssignmentDetailsFormResult {
  formData: AssignmentUpdateData;
  errors: Record<string, string>;
  saving: boolean;
  statusOptions: Array<{
    value: string;
    label: string;
    secondary?: string;
    startIcon?: React.ReactElement;
  }>;
  userOptions: Array<{
    value: string;
    label: string;
    secondary?: string;
    email?: string;
    avatar?: string;
    name?: string;
    first_name?: string;
    last_name?: string;
    photo_url?: string;
  }>;
  handleInputChange: (
    field: keyof AssignmentUpdateData,
    value: string | number | undefined,
  ) => void;
  handleSave: () => Promise<void>;
}
