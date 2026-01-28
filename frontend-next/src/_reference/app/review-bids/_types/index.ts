export interface IProjectRequest {
  id: number | undefined;
  subject: string;
  description: string;
  status: string;
  custom_status?: string;
  custom_status_id?: number;
  priority: string;
  created_at: string;
  updated_at: string;
  organization_id: number;
  requester_id: number;
  assignee_id: number;
  parameters: {
    files_to_translate?: Array<{
      file_uuid?: string;
      filename: string;
      extension?: string;
      word_count: number;
      translation_methodology:
        | string
        | {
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
      source_language: string;
      content_type: string;
      is_placeholder?: boolean;
    }>;
    target_languages?:
      | string[]
      | Array<{
          code: string;
          name: string;
        }>;
    managing_organization?: {
      id: string;
      name: string;
    };
    timeline?: {
      bid_due_date?: string;
      project_due_date?: string;
      rush_job?: boolean;
      milestones?: Array<{
        name: string;
        due_date: string;
      }>;
    };
    project_details?: {
      description?: string;
      study_id?: string;
      special_instructions?: string;
      glossary_requirements?: string;
      style_guide_requirements?: string;
    };
    pricing?: Array<{
      file: string;
      targetLanguage: string;
      methodology: string;
      wordCount: number;
      breakdown: {
        translation: {
          forwardTranslation: number;
          backwardTranslation: number;
          total: number;
        };
        review: {
          forwardReviewHours: number;
          backwardReviewHours: number;
          totalReviewHours: number;
          totalReviewCost: number;
        };
        certification: {
          hours: number;
          cost: number;
        };
        vendor: {
          baseCosts: number;
          managementCosts: number;
          totalVendorCosts: number;
        };
        overheads: number;
        totalPrice: number;
      };
    }>;
  };
  organization_role?: {
    is_managing: boolean;
    is_client: boolean;
  };
  organizations?: {
    managing_organization?: {
      id: string;
      name: string;
    };
    client_organization?: {
      id: string;
      name: string;
    };
  };
}

export interface ITicketComment {
  id: number;
  type: string;
  body: string;
  html_body: string;
  plain_body: string;
  created_at: string;
  author_id: number;
  author: {
    id: number;
    name: string;
    email: string;
    role: string;
    photo?: {
      content_url: string;
      width: number;
      height: number;
    };
  };
  public: boolean;
  attachments: Array<{
    id: number;
    file_name: string;
    content_url: string;
    content_type: string;
    size: number;
    thumbnails: unknown[];
  }>;
  metadata: Record<string, unknown>;
  via: Record<string, unknown>;
}
