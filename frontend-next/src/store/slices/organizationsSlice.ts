import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ManagingOrganization } from '@/services/organizationsService';
import type { Organization } from '@/types/AppData';

export interface OrganizationsState {
  organizations: Organization[];
  currentOrganization: Organization | null;
  managingOrganization: ManagingOrganization | null;
  isSwitchingOrganization: boolean;
  organizationsLoading: boolean;
  organizationsError: string | null;
}

const initialState: OrganizationsState = {
  organizations: [],
  currentOrganization: null,
  managingOrganization: null,
  isSwitchingOrganization: false,
  organizationsLoading: true,
  organizationsError: null,
};

const organizationsSlice = createSlice({
  name: 'organizations',
  initialState,
  reducers: {
    setOrganizationsError(state, action: PayloadAction<string | null>) {
      state.organizationsError = action.payload;
    },
    setOrganizations(state, action: PayloadAction<Organization[]>) {
      state.organizations = action.payload;
    },
    setCurrentOrganization(state, action: PayloadAction<string>) {
      const organizationId = action.payload;
      const org =
        state.organizations.find(
          (o) => String(o.zendesk_id) === organizationId || o.uuid === organizationId,
        ) || null;
      state.currentOrganization = org;
    },
    setManagingOrganization(state, action: PayloadAction<ManagingOrganization | null>) {
      state.managingOrganization = action.payload;
    },
    setIsSwitchingOrganization(state, action: PayloadAction<boolean>) {
      state.isSwitchingOrganization = action.payload;
    },
    setOrganizationsLoading(state, action: PayloadAction<boolean>) {
      state.organizationsLoading = action.payload;
    },
    resetOrganizationsState() {
      return initialState;
    },
  },
});

export const {
  setOrganizationsError,
  setOrganizations,
  setCurrentOrganization,
  setManagingOrganization,
  setIsSwitchingOrganization,
  setOrganizationsLoading,
  resetOrganizationsState,
} = organizationsSlice.actions;

export const organizationsReducer = organizationsSlice.reducer;
