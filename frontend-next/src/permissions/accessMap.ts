import { ACCESS_KEYS, type AccessKey } from './accessKeys';
import type { PermissionModule } from '@/permissions';

export const ACCESS_DEFINITION: Record<AccessKey, { module: PermissionModule; code: string }> = {
  [ACCESS_KEYS.PROJECTS]: {
    module: 'pm',
    code: 'projects',
  },
  [ACCESS_KEYS.CLIENT_PROJECTS]: {
    module: 'client',
    code: 'projects',
  },
  [ACCESS_KEYS.USERS]: {
    module: 'pm',
    code: 'users',
  },
  [ACCESS_KEYS.TASKS]: {
    module: 'pm',
    code: 'tasks',
  },
  [ACCESS_KEYS.MILESTONES]: {
    module: 'pm',
    code: 'milestones',
  },
  [ACCESS_KEYS.BIDS]: {
    module: 'pm',
    code: 'bids',
  },
  [ACCESS_KEYS.CLIENT_BIDS]: {
    module: 'client',
    code: 'bids',
  },
};
