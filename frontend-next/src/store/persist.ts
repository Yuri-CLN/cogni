import type { PersistConfig } from 'redux-persist';
import type { LayoutState } from '@/store/slices/layoutSlice';
import type { OrganizationsState } from '@/store/slices/organizationsSlice';
import type { SidebarState } from '@/store/slices/sidebarSlice';
import type { UserState } from '@/store/slices/userSlice';
import { localPersistStorage, sessionPersistStorage } from '@/store/storage';

export const userPersistConfig: PersistConfig<UserState> = {
  key: 'user-storage',
  version: 1,
  storage: sessionPersistStorage,
  whitelist: ['user', 'userRole', 'permissions', 'access', 'userAccount'],
};

export const organizationsPersistConfig: PersistConfig<OrganizationsState> = {
  key: 'organizations-storage',
  version: 1,
  storage: sessionPersistStorage,
  whitelist: ['organizations', 'currentOrganization', 'managingOrganization'],
};

export const layoutPersistConfig: PersistConfig<LayoutState> = {
  key: 'layout-preferences',
  version: 1,
  storage: localPersistStorage,
  whitelist: ['isHeaderVisible'],
};

export const sidebarPersistConfig: PersistConfig<SidebarState> = {
  key: 'sidebar-preferences',
  version: 1,
  storage: localPersistStorage,
  whitelist: ['isSidebarOpen'],
};
