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

export interface Project {
  id: string;
  name: string;
  targetLanguage: string;
  targetLanguageLabel: string;
  sponsor?: string;
  targetDate?: string;
  expectedNumberOfParticipants?: number;
  status: 'draft' | 'active' | 'completed' | 'archived';
  scale: Scale | null;
  demographicTemplate: 'minimal' | 'extended' | 'custom';
  customDemographicFields: DemographicField[];
  createdAt: string;
  updatedAt: string;
}

export type ParticipantEventType = 'entered' | 'changed' | 'saved' | 'locked' | 'unlocked';

export interface ParticipantEvent {
  id: string;
  type: ParticipantEventType;
  field?: string; // Field name if it's a field change
  oldValue?: any; // Previous value (for 'changed' events)
  newValue?: any; // New value (for 'changed' events)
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
  demographics: Record<string, any>;
  status: 'draft' | 'approved' | 'archived' | 'enrolled' | 'interviewed' | 'study completed';
  createdAt: string;
  history: ParticipantEvent[];
  comments: ParticipantComment[];
  isLocked?: boolean;
  lockedAt?: string;
  lockedBy?: string;
  isSynthetic?: boolean;
}

export interface InterviewGuide {
  id: string;
  projectId: string;
  version: number;
  surveyJson: object;
  interviewerNotes: Record<string, string>;
  isActive: boolean;
  createdAt: string;
}

export interface Interview {
  id: string;
  projectId: string;
  participantId: string;
  guideId: string;
  responses: Record<string, any>; // Survey responses
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  scheduledDate?: string;
  conductedDate?: string;
  completedDate?: string;
  interviewerNotes?: string;
  history: ParticipantEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  projectId: string;
  name: string;
  type: 'concept' | 'support';
  mimeType: string;
  size: number;
  dataBase64: string;
  uploadedAt: string;
}

export interface CreateProjectInput {
  name: string;
  targetLanguage: string;
  targetLanguageLabel: string;
  sponsor?: string;
  targetDate?: string;
  expectedNumberOfParticipants?: number;
  scale?: Scale | null;
  demographicTemplate: 'minimal' | 'extended' | 'custom';
  customDemographicFields: DemographicField[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
