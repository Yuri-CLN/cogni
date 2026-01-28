import type { RootState } from '@/store/store';

export const selectOrganizationsState = (state: RootState) => state.organizations;
export const selectOrganizations = (state: RootState) => state.organizations.organizations;
export const selectCurrentOrganization = (state: RootState) =>
  state.organizations.currentOrganization;
export const selectManagingOrganization = (state: RootState) =>
  state.organizations.managingOrganization;
export const selectOrganizationsLoading = (state: RootState) =>
  state.organizations.organizationsLoading;
export const selectOrganizationsError = (state: RootState) =>
  state.organizations.organizationsError;
export const selectIsSwitchingOrganization = (state: RootState) =>
  state.organizations.isSwitchingOrganization;
