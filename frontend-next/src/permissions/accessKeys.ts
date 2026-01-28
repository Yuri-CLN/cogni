export const ACCESS_KEYS = {
  PROJECTS: 'projects',
  CLIENT_PROJECTS: 'client_projects',
  USERS: 'users',
  TASKS: 'tasks',
  MILESTONES: 'milestones',
  BIDS: 'bids',
  CLIENT_BIDS: 'client_bids'
} as const;

export type AccessKey = typeof ACCESS_KEYS[keyof typeof ACCESS_KEYS];
