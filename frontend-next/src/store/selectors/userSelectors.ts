import type { RootState } from '@/store/store';

export const selectUserState = (state: RootState) => state.user;
export const selectUser = (state: RootState) => state.user.user;
export const selectUserRole = (state: RootState) => state.user.userRole;
export const selectPermissions = (state: RootState) => state.user.permissions;
export const selectAccess = (state: RootState) => state.user.access;
export const selectUserAccount = (state: RootState) => state.user.userAccount;
