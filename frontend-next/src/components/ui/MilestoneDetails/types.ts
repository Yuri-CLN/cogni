import type { Assignment, Comment, CommentAttachment, CustomStatus } from '@/types/AppData';

export interface Milestone {
  id?: string | number;
  task_id?: number;
  name?: string;
  due_date?: string;
  custom_status_id?: number | string;
  custom_status_label?: string;
  customStatusLabel?: string;
  languages?: string[];
  files?: string[];
  agent_label?: string;
}

export interface MilestoneDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  milestone: Milestone;
  projectId: string;
  projectAssignments: Assignment[];
  onMilestoneUpdate?: () => void;
}

export type MilestoneTab = 'comments';

export interface FilesByAssignment {
  [key: string]: {
    assignment: Assignment;
    assignmentTitle: string;
    attachments: CommentAttachment[];
  };
}

export interface UseMilestoneCommentsResult {
  milestoneComments: Comment[];
  handleSendComment: (message: string, attachments?: File[]) => Promise<void>;
}

export interface UseMilestoneStatusResult {
  customStatuses: CustomStatus[];
  selectedStatus: string;
  isStatusChanged: boolean;
  isUpdatingStatus: boolean;
  handleUpdateStatus: () => Promise<void>;
  setSelectedStatus: (status: string) => void;
}
