import type { PermissionsByModule } from '@/permissions';

export interface Organization {
  id: string;
  zendesk_id: number;
  uuid: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientOrganization {
  id: number;
  name: string;
  details?: string;
  created_at: string;
  updated_at: string;
  organization_fields?: Record<string, unknown>;
}

export interface ClientProjectsResponse {
  organizations: ClientOrganization[];
  total_count: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface Permission {
  code: string;
  mode: string;
  name: string;
  entities: Record<string, unknown>;
}

export interface AthenaUserRef {
  uuid: string;
  email: string;
  name: string;
}

export interface AthenaUser {
  uuid: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  name: string;
  active: boolean;
  account: {
    uuid: string;
    organization: {
      uuid: string;
      zendesk_id: number;
      name: string;
    };
    role: {
      uuid: string;
      name: string;
      permissions: PermissionsByModule;
    };
    active: boolean;
    access: {
      modules: {
        pm: boolean;
        core: boolean;
        client: boolean;
      };
    };
    created_at: string;
    updated_at: string;
  };
  created_at: string;
  updated_at: string;
  user_fields?: {
    details?: string | Record<string, unknown>;
    permissions?: string | Record<string, unknown>;
    roles?: string | string[];
    [key: string]: unknown;
  };
}

export interface User extends AthenaUser {
  id: number | string;
  organization_id?: number;
  photo_url?: string;
  role?: string | string[]; // Can be string, array of strings, or undefined
  roles?: string[]; // Legacy field for backward compatibility
  access_to_athena?: boolean;
  athena_first_login_at?: string;
  athena_last_login_at?: string;
  languages?: string[];
  athena_roles?: Record<string, string>;
  hc_roles?: string[];
  details?: {
    languages?: string[];
    [key: string]: unknown;
  };
}

export interface CommentAuthor {
  id: number;
  name: string;
  email: string;
  role: string;
  photo?: {
    content_url: string;
    width: number;
    height: number;
  };
}

export interface CommentAttachment {
  id: number;
  file_name: string;
  content_url: string;
  content_type: string;
  size: number;
  thumbnails: unknown[];
}

export interface Comment {
  id: number;
  type: string;
  author_id: number;
  body: string;
  html_body: string;
  plain_body: string;
  public: boolean;
  created_at: string;
  attachments: CommentAttachment[];
  metadata: Record<string, unknown>;
  via: Record<string, unknown>;
  author: CommentAuthor;
}

export interface Communications {
  comments: Comment[];
  count: number;
  project_id: number;
}

export interface Assignment {
  id: number;
  title: string;
  status: string;
  priority?: string;
  created_at: string;
  updated_at: string;
  assignee_id?: number;
  source_locale?: string | { code: string; name?: string };
  organization_id?: number;
  parent_project_id?: number; // Legacy field for backward compatibility
  parent_project?: { id: number; title?: string }; // Nested parent project object from backend
  assignment_type?: string | { value: string; name?: string };
  assignment_instructions?: string;
  target_locale?: string | { code: string; name?: string };
  resource?: number;
  communication_ticket?: number;
  target_date?: string;
  custom_status_id?: number;
  custom_status?: string; // Backend returns the custom status label as string
  custom_status_label?: string; // Legacy field for backward compatibility
  inbound_resid?: number;
  inbound_file?: {
    file_name: string;
    file_type: string;
    file_size?: number;
    word_count?: number;
    content_url?: string;
  };
  linked_ticketid?: number;
  parameters?: string | Record<string, unknown>;
  assignee?: User;
  resource_user?: User;
}

export interface CustomStatusNode {
  id: number;
  label?: string;
}

export interface Project {
  id: string;
  organizationId: string;
  name: string;
  title?: string;
  description?: string;
  status: string;
  statusLabel?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  targetDate?: string;
  startDate?: string;
  filesCount: number;
  lastChange: string;
  translate: string[];
  methodology?: string;
  documentsToTranslate?: string[]; // Names of files that need translation
  referenceDocuments?: string[]; // Names of reference files (glossaries, style guides, etc.)
  filesToTranslateCount?: number; // Count of files to translate
  referenceFilesCount?: number; // Count of reference files
  totalWordCount?: number; // Total words across all files
  filesToTranslateWordCount?: number; // Words in files to translate
  referenceFilesWordCount?: number; // Words in reference files
  // Additional parameters from Zendesk
  therapeuticArea?: string;
  clientOrganization?: string | { id: number; name?: string | null };
  localizationOrganization?: string;
  sourceLocale?: string;
  customStatus?: CustomStatusNode;
  requester?: { id: number; name?: string; email?: string } | null;
  createdAt: string;
  updatedAt: string;
  parameters?: {
    files_to_translate?: Array<{
      id: number;
      file_uuid?: string;
      file_name: string;
      file_size: number;
      file_type: string;
      word_count?: number;
      source_language: string;
      target_languages: string[];
      methodology: string;
    }>;
    reference_files?: Array<{
      id: number;
      file_name: string;
      file_size: number;
      file_type: string;
      word_count?: number;
    }>;
    translation_methodology?: string;
    priority?: string;
    target_date?: string;
    therapeutic_area?: string;
    client_organization?: string;
    localization_organization?: string;
    timeline?: {
      bid_due_date?: string;
      project_due_date?: string;
      rush_job?: boolean;
      milestones?: Array<Record<string, unknown>>;
      milestone_groups?: Array<Record<string, unknown>>;
    };
  };
}

export interface File {
  id: string;
  organizationId: string;
  projectId: string | null;
  name: string;
  type: 'general' | 'to_translate' | 'reference';
  size: number;
  mimeType: string;
  extension: string;
  content?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  tags: string[];
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface TranslationMemoryFile {
  id: string;
  organizationId: string;
  name: string;
  type: 'translationMemory';
  size: number;
  mimeType: string;
  extension: string;
  sourceLanguage: string;
  targetLanguage: string;
  entriesCount: number;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  tags: string[];
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocaleOption {
  value: string;
  label: string;
  id?: string;
  nativeName?: string;
  code?: string;
  symbol?: string;
  rawName?: string;
  customFields?: {
    code?: string;
    symbol?: string;
    native_name?: string;
    [key: string]: unknown;
  };
}

export interface AssignmentType {
  name: string;
  key: string;
  label: string;
  value: string;
  id?: number;
}

export interface LocalesCache {
  locales: LocaleOption[];
  timestamp: number;
}

export interface OrganizationsCache {
  organizations: Organization[];
  currentOrganizationId: string | null;
  timestamp: number;
}

export interface ProjectsCache {
  projects: Project[];
  organizationId: string;
  timestamp: number;
  totalProjectsPages: number | null;
  loadedProjectsPage: number | null;
  totalCount?: number | null;
  projectDetails?: Record<string, unknown>;
}

export interface AssignmentListResponse {
  assignments: Assignment[];
  total_count: number;
  page: number;
  per_page: number;
  total_pages: number;
  communications?: GroupedCommunications;
}

export interface AssignmentsCache {
  assignments: Record<
    string,
    {
      response: AssignmentListResponse;
      timestamp: number;
    }
  >;
}

export interface CommunicationsCache {
  communications: Record<
    string,
    {
      communications: Communications;
      timestamp: number;
    }
  >;
}

export interface CustomStatus {
  id: number;
  name: string;
  label?: string;
  agent_label: string;
  end_user_label?: string;
  raw_name?: string;
  value?: string;
  description?: string;
  default?: boolean;
  field_title?: string;
  field_type?: string;
  forms?: string[]; // List of form names this status belongs to
  color?: string;
}

export interface UsersCache {
  users: User[];
  timestamp: number;
  organizationId?: string | null;
}

export interface CustomStatusesCache {
  statuses: CustomStatus[];
  timestamp: number;
}

export interface ProjectRequestsCache {
  projectRequests: Array<Record<string, unknown>>;
  organizationId: string | null;
  userRole?: 'client' | 'project_manager' | 'account_manager' | null;
  timestamp: number;
}

export interface MilestonesCache {
  [projectId: string]: {
    milestones: Array<Record<string, unknown>>;
    milestone_groups?: Array<Record<string, unknown>>;
    timestamp: number;
  };
}

export interface AppData {
  files: File[];
  translationMemoryFiles: TranslationMemoryFile[];
  locales?: LocalesCache;
  localesCache?: LocalesCache;
  organizationsCache?: OrganizationsCache;
  projectsCache?: ProjectsCache;
  projectRequestsCache?: ProjectRequestsCache;
  assignmentsCache?: AssignmentsCache;
  communicationsCache?: CommunicationsCache;
  usersCache?: UsersCache;
  customStatusesCache?: CustomStatusesCache;
  milestonesCache?: MilestonesCache;
  assignmentTypes?: AssignmentType[];
  projects?: Project[];
}

export interface AppStats {
  translationMemory: number;
  projects: number;
  files: number;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface ApiError {
  status: number;
  message: string;
  code?: string;
}

// CRUD operation types
export type CreateProjectData = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateProjectData = Partial<
  Omit<Project, 'id' | 'organizationId' | 'createdAt' | 'updatedAt'>
>;

export type CreateFileData = Omit<File, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateFileData = Partial<
  Omit<File, 'id' | 'organizationId' | 'createdAt' | 'updatedAt'>
>;

export type CreateTranslationMemoryFileData = Omit<
  TranslationMemoryFile,
  'id' | 'createdAt' | 'updatedAt'
>;
export type UpdateTranslationMemoryFileData = Partial<
  Omit<TranslationMemoryFile, 'id' | 'organizationId' | 'createdAt' | 'updatedAt'>
>;

export type CreateOrganizationData = Omit<Organization, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateOrganizationData = Partial<Omit<Organization, 'id' | 'createdAt' | 'updatedAt'>>;

export type CreateUserData = Pick<
  User,
  'name' | 'email' | 'roles' | 'languages' | 'access_to_athena'
>;
export type UpdateUserData = Partial<Omit<User, 'id'>>;

export interface CommunicationGroup {
  id: number;
  type: 'project' | 'assignment' | 'milestone';
  comments: Comment[];
}

export interface GroupedCommunications {
  project_id: number;
  count: number;
  groups: CommunicationGroup[];
}

export interface ChangeLog {
  attr: string;
  from: string;
  to: string;
  by: AthenaUserRef;
  at: string;
}

export interface IssueComment {
  uuid: string;
  body: string;
  author: AthenaUserRef;
  commentable_uuid: string;
  commentable_type: 'Issue';
  created_at: string;
  updated_at: string;
}

export interface Issue {
  uuid: string;
  uid: string;
  execution_uuid: string;
  paragraph_uuid: string;
  paragraph_identifier: string;
  title: string;
  description: string | null;
  scope: string;
  category: string;
  status: 'open' | 'resolved' | 'reopened' | 'closed';
  reporter: AthenaUserRef;
  change_log: ChangeLog[];
  context: unknown;
  comments: IssueComment[];
  created_at: string;
  updated_at: string;
}
