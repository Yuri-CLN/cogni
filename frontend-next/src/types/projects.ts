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

export interface Participant {
  id: string;
  projectId: string;
  codedId: string;
  demographics: Record<string, unknown>;
  status: ParticipantStatus;
  createdAt: string;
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
  sponsor?: string;
  targetDate?: string;
  scale?: Scale | null;
  demographicTemplate: DemographicTemplate;
  customDemographicFields: DemographicField[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
