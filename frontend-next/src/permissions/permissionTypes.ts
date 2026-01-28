export type PermissionMode = 'read' | 'manage';
export type PermissionModule = 'pm' | 'core' | 'client';

export interface Permission {
  code: string;
  mode: PermissionMode;
  // Optional metadata (present in mock/API payloads)
  name?: string;
  entities?: Record<string, unknown>;
}

export type PermissionsByModule = {
  pm: Permission[];
  core: Permission[];
  client: Permission[];
};
