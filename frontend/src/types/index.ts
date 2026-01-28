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
  status: 'draft' | 'active' | 'completed' | 'archived';
  scale: Scale | null;
  demographicTemplate: 'minimal' | 'extended' | 'custom';
  customDemographicFields: DemographicField[];
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  projectId: string;
  codedId: string;
  demographics: Record<string, any>;
  status: 'draft' | 'approved' | 'archived' | 'enrolled' | 'interviewed' | 'study completed';
  createdAt: string;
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
  scale?: Scale | null;
  demographicTemplate: 'minimal' | 'extended' | 'custom';
  customDemographicFields: DemographicField[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
