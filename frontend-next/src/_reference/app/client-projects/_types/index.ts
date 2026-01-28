export interface CustomStatusNode {
  id: number
  label?: string
}

export interface Project {
  id: number;
  title: string;
  target_languages: string[];
  parameters?: Record<string, unknown>;
  custom_status?: CustomStatusNode;
  target_date?: string;
  priority?: string;
  source_locale?: string;
  organization_id?: number;
  created_at: string;
  updated_at: string;
  status: string;
}
