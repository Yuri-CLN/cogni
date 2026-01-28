/**
 * Project-related types for CogDebrief
 * Migrated from MVP project
 */

export interface ScaleItem {
  itemId: string;
  itemText: string;
  responseOptions: string[];
  concept?: string;
}

export interface Scale {
  scaleName: string;
  language: string;
  version?: string;
  items: ScaleItem[];
}

export interface DemographicField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect';
  options?: string[];
  required: boolean;
}

export type ProjectStatus = 'draft' | 'active' | 'completed' | 'archived';
export type DemographicTemplate = 'minimal' | 'extended' | 'custom';
export type ParticipantStatus =
  | 'draft'
  | 'approved'
  | 'archived'
  | 'enrolled'
  | 'interviewed'
  | 'study completed';
export type DocumentType = 'concept' | 'support';

export interface Project {
  id: string;
  name: string;
  targetLanguage: string;
  targetLanguageLabel: string;
  sponsor?: string;
  targetDate?: string;
  status: ProjectStatus;
  scale: Scale | null;
  demographicTemplate: DemographicTemplate;
  customDemographicFields: DemographicField[];
  createdAt: string;
  updatedAt: string;
}

export type ParticipantEventType = 'entered' | 'changed' | 'saved' | 'locked' | 'unlocked';

export interface ParticipantEvent {
  id: string;
  type: ParticipantEventType;
  field?: string; // Field name if it's a field change
  oldValue?: unknown; // Previous value (for 'changed' events)
  newValue?: unknown; // New value (for 'changed' events)
  timestamp: string;
  userId?: string; // Could be used for multi-user scenarios
}

export interface ParticipantComment {
  id: string;
  text: string;
  timestamp: string;
  userId?: string;
}

export interface Participant {
  id: string;
  projectId: string;
  codedId: string;
  demographics: Record<string, unknown>;
  status: ParticipantStatus;
  createdAt: string;
  history?: ParticipantEvent[];
  comments?: ParticipantComment[];
  isLocked?: boolean;
  lockedAt?: string;
  lockedBy?: string;
  isSynthetic?: boolean;
}

export interface InterviewGuide {
  id: string;
  projectId: string;
  version: number;
  surveyJson: Record<string, unknown>;
  interviewerNotes: Record<string, string>;
  isActive: boolean;
  createdAt: string;
}

export interface Interview {
  id: string;
  projectId: string;
  participantId: string;
  guideId: string;
  responses: Record<string, unknown>; // Survey responses
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  scheduledDate?: string;
  conductedDate?: string;
  completedDate?: string;
  interviewerNotes?: string;
  history?: ParticipantEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  projectId: string;
  name: string;
  type: DocumentType;
  mimeType: string;
  size: number;
  dataBase64: string;
  uploadedAt: string;
}

export interface CreateProjectInput {
  name: string;
  targetLanguage: string;
  targetLanguageLabel: string;
  expectedNumberOfParticipants?: number;
  targetDate?: string;
  scale?: Scale | null;
  demographicTemplate: DemographicTemplate;
  customDemographicFields: DemographicField[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
