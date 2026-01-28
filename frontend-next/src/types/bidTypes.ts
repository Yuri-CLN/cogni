export interface IBidFileDetails {
  id: string;
  fileId: string;
  file?: File;
  name: string;
  file_size: number;
  file_type: string;
  source_language: string;
  content_type: string;
  word_count: number;
  translation_methodology: {
    code: string;
    name: string;
    customComponents?: {
      forward: number;
      backwards: number;
      review: boolean;
      reconciliation: boolean;
      resolution: boolean;
      certificate: boolean;
      customSteps: string;
    };
  };
  dtp_required?: boolean;
  redaction_required?: boolean;
  timestamp: number;
  is_reference: boolean;
  is_placeholder: boolean;
}

export interface IBidPlaceholderDetails {
  id: string;
  name: string;
  extension: string;
  source_language: string;
  content_type: string;
  word_count: number;
  translation_methodology: {
    code: string;
    name: string;
    customComponents?: {
      forward: number;
      backwards: number;
      review: boolean;
      reconciliation: boolean;
      resolution: boolean;
      certificate: boolean;
      customSteps: string;
    };
  };
  dtp_required?: false;
  redaction_required?: boolean;
  timestamp: number;
  is_reference: boolean;
  is_placeholder: boolean;
}

export interface IBidReferenceDetails {
  id: string;
  name: string;
  size: number;
  fileId: string;
  file?: File;
  timestamp: string;
  is_reference: boolean;
  is_placeholder: boolean;
}

export type TMilestone = {
  id?: string; // useFieldArray's internal ID
  milestone_id?: string; // Our custom milestone ID for grouping
  name: string;
  due_date: string;
  files?: string[]; // Array of file IDs
  languages?: string[]; // Array of language codes
};

export type TMilestoneGroup = {
  id: string;
  name: string;
  milestoneIds: string[];
};

export interface ITimelineSettingsDetails {
  bid_due_date?: string;
  project_due_date?: string;
  rush_job?: boolean;
  // target_files: false,
  // bilingual_files: false,
  // reconciliation_report: false,
  // back_translation_report: false,
  // ispor_artifacts: false,
  // certificates: true,
  milestones?: TMilestone[];
  milestone_groups?: TMilestoneGroup[];
}

export interface IProjectInformationDetails {
  project_name?: string;
  study_id?: string;
  project_description: string;
  special_instructions: string;
  glossary_requirements: string;
  style_guide_requirements: string;
}
