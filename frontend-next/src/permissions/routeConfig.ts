import type { PermissionMode, PermissionModule } from './permissionTypes';
import { ROUTES } from '@/constants/routes';

export interface RoutePermissionRule {
  route: string;
  code: string;
  modules: PermissionModule[];
  allowedModes: PermissionMode[];
}

export const ROUTE_PERMISSION_RULES: RoutePermissionRule[] = [
  {
    route: ROUTES.BID_REQUEST,
    code: 'bids',
    modules: ['client', 'pm'],
    allowedModes: ['manage'],
  },
  {
    route: ROUTES.REVIEW_BIDS,
    code: 'bids',
    modules: ['client', 'pm'],
    allowedModes: ['read', 'manage'],
  },
  {
    route: ROUTES.CLIENT_PROJECTS,
    code: 'projects',
    modules: ['client'],
    allowedModes: ['read', 'manage'],
  },
  {
    route: ROUTES.PROJECTS,
    code: 'projects',
    modules: ['pm'],
    allowedModes: ['read', 'manage'],
  },
  {
    route: ROUTES.USERS,
    code: 'users',
    modules: ['pm'],
    allowedModes: ['read', 'manage'],
  },
  {
    route: ROUTES.DATA_MANAGER,
    code: 'data_manager',
    modules: ['pm'],
    allowedModes: ['manage'],
  },
  {
    route: ROUTES.FILES,
    code: 'files',
    modules: ['pm'],
    allowedModes: ['manage'],
  },
  {
    route: ROUTES.TRANSLATE_NOW,
    code: 'tasks',
    modules: ['pm'],
    allowedModes: ['manage'],
  },
];
