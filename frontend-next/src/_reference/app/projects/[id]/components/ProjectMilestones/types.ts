import type { Assignment, CustomStatus, Project } from '@/types/AppData';
import type { TMilestone, TMilestoneGroup } from '@/types/bidTypes';

// Extended milestone type with additional fields used in this component
export type ExtendedMilestone = TMilestone & {
  milestone_status?: 'drafted' | 'created';
  isNewlyAdded?: boolean;
  custom_status?: string;
  task_id?: number;
};

export interface ProjectMilestonesProps {
  project: Project | null;
  projectId: string;
  onCreateMilestones: () => void;
  onMilestonesSaved?: () => void;
  projectAssignments?: Assignment[];
}

export interface MilestoneEdits {
  name?: string;
  due_date?: string;
  custom_status?: string;
}

export interface MilestoneCardProps {
  milestone: ExtendedMilestone;
  variant: 'card' | 'div';
  editedMilestones: Map<string, MilestoneEdits>;
  editedCreatedMilestones: Map<string, MilestoneEdits>;
  selectedGhostIds: Set<string>;
  deletedGhostIds: Set<string>;
  customStatuses: CustomStatus[];
  formattedFiles: Array<{
    id: string;
    name: string;
    file_name: string;
    file_size: number;
    file_type: string;
    word_count: number;
    source_language: string;
    target_languages: string[];
    methodology: string;
    is_placeholder?: boolean;
    extension?: string;
  }>;
  targetLanguages: string[];
  draggedMilestoneId: string | null;
  hideGhostActions?: boolean;
  showDelete?: boolean;
  onDelete?: (milestoneId: string) => void;
  onMilestoneClick: (milestone: ExtendedMilestone) => void;
  onMilestoneEdit: (
    milestoneId: string,
    field: 'name' | 'due_date' | 'custom_status',
    value: string | number,
    isCreated: boolean,
  ) => void;
  onGhostIconClick: (e: React.MouseEvent, milestoneId: string) => void;
  onDeleteGhostMilestone: (e: React.MouseEvent, milestoneId: string) => void;
  onDragStart: (e: React.DragEvent, milestoneId: string) => void;
  onDragEnd: () => void;
  onRemoveNewlyAdded: (milestoneId: string) => void;
}

export interface MilestoneGroupHeaderProps {
  group: TMilestoneGroup | null;
  isUngrouped?: boolean;
  editingGroupId: string | null;
  editingGroupName: string;
  deletedGroupIds: Set<string>;
  onStartEdit: (groupId: string, currentName: string) => void;
  onFinishEdit: () => void;
  onEditNameChange: (name: string) => void;
  onDeleteGroup: (e: React.MouseEvent, groupId: string) => void;
}

export interface MilestoneGroupColumnProps {
  group: TMilestoneGroup | null;
  isUngrouped?: boolean;
  milestones: ExtendedMilestone[];
  editedMilestones: Map<string, MilestoneEdits>;
  editedCreatedMilestones: Map<string, MilestoneEdits>;
  selectedGhostIds: Set<string>;
  deletedGhostIds: Set<string>;
  customStatuses: CustomStatus[];
  formattedFiles: Array<{
    id: string;
    name: string;
    file_name: string;
    file_size: number;
    file_type: string;
    word_count: number;
    source_language: string;
    target_languages: string[];
    methodology: string;
    is_placeholder?: boolean;
    extension?: string;
  }>;
  targetLanguages: string[];
  draggedMilestoneId: string | null;
  editingGroupId: string | null;
  editingGroupName: string;
  deletedGroupIds: Set<string>;
  hideGhostActions?: boolean;
  showDelete?: boolean;
  onDeleteMilestone?: (milestoneId: string) => void;
  enableUngroupedDrop?: boolean;
  onUngroupedDrop?: (e: React.DragEvent) => void;
  draggedFromGroupId?: string | null;
  draggedStartY?: number | null;
  ungroupedDropOffset?: number;
  onMilestoneClick: (milestone: ExtendedMilestone) => void;
  onMilestoneEdit: (
    milestoneId: string,
    field: 'name' | 'due_date' | 'custom_status',
    value: string | number,
    isCreated: boolean,
  ) => void;
  onGhostIconClick: (e: React.MouseEvent, milestoneId: string) => void;
  onDeleteGhostMilestone: (e: React.MouseEvent, milestoneId: string) => void;
  onDragStart: (e: React.DragEvent, milestoneId: string) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, targetGroupId: string) => void;
  onRemoveNewlyAdded: (milestoneId: string) => void;
  onStartEditGroup: (groupId: string, currentName: string) => void;
  onFinishEditGroup: () => void;
  onEditNameChange: (name: string) => void;
  onDeleteGroup: (e: React.MouseEvent, groupId: string) => void;
  onAddMilestone: (groupId: string | null) => void;
}
