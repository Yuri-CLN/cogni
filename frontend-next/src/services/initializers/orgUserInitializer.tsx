'use client';

import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { mapPermissionsToAccess } from '@/permissions';
import { getMockUserByRole } from '@/services/mock/data/users';
import { getOrganizationsFn, type OrganizationRaw } from '@/services/queriesFn/organizationsFn';
import { getUserFn } from '@/services/queriesFn/userFn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectCurrentOrganization,
  selectIsSwitchingOrganization,
} from '@/store/selectors/organizationsSelectors';
import {
  setCurrentOrganization,
  setOrganizations,
  setOrganizationsLoading,
} from '@/store/slices/organizationsSlice';
import {
  setAccess,
  setPermissions,
  setUser,
  setUserAccount,
  setUserRole,
} from '@/store/slices/userSlice';
import type { Organization, User } from '@/types/AppData';

export const OrgUserInitializer = () => {
  const dispatch = useAppDispatch();
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const isSwitchingOrganization = useAppSelector(selectIsSwitchingOrganization);

  // Store current organization in ref to avoid stale closure
  const currentOrganizationRef = useRef(currentOrganization);
  currentOrganizationRef.current = currentOrganization;

  // Query for organizations with side effects in queryFn wrapper
  useQuery<OrganizationRaw[]>({
    queryKey: ['organizations'],
    queryFn: async () => {
      dispatch(setOrganizationsLoading(true));
      const orgData = await getOrganizationsFn();

      if (orgData && Array.isArray(orgData)) {
        dispatch(setOrganizationsLoading(false));
        const normalized: Organization[] = orgData.map((item) => ({
          id: String(item.zendesk_id),
          zendesk_id: item.zendesk_id,
          uuid: item.uuid,
          name: item.name,
          description: item.description ?? undefined,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        }));

        dispatch(setOrganizations(normalized));

        if (!currentOrganizationRef.current && normalized.length > 0) {
          dispatch(setCurrentOrganization(normalized[0]?.id));
        }
      }

      return orgData;
    },
  });

  // Query for user with side effects in queryFn wrapper
  useQuery<User>({
    queryKey: ['user', currentOrganization?.uuid],
    queryFn: async () => {
      if (!currentOrganization) {
        throw new Error('Current organization is not set');
      }

      const userData =
        process.env.NEXT_PUBLIC_MOCK_AUTH === 'true'
          ? getMockUserByRole(currentOrganization.uuid)
          : await getUserFn(currentOrganization.uuid);

      // Always save user data to store if available
      if (userData) {
        dispatch(setUser(userData));

        if (userData.account) {
          const { account } = userData;
          const permissions = account.role.permissions;

          dispatch(setUserAccount(account));
          dispatch(setPermissions(permissions));

          const access = mapPermissionsToAccess(permissions);
          dispatch(setAccess(access));

          const roleName = account.role?.name?.toLowerCase();

          // Check if user has active permissions (only manage grants access) in client module
          const hasClientPermissions = permissions?.client?.some((p) => p.mode === 'manage');
          // Check if user has active permissions (only manage grants access) in pm module
          const hasPmPermissions = permissions?.pm?.some((p) => p.mode === 'manage');

          // Determine role based on role name first, then permissions
          if (roleName === 'client') {
            dispatch(setUserRole('client'));
          } else if (roleName === 'account_manager' || roleName === 'account manager') {
            dispatch(setUserRole('account_manager'));
          } else if (
            roleName === 'project manager' ||
            roleName === 'project_manager' ||
            hasPmPermissions
          ) {
            dispatch(setUserRole('project_manager'));
          } else if (hasClientPermissions && !hasPmPermissions) {
            dispatch(setUserRole('client'));
          }
        }
      }

      return userData;
    },
    enabled: !!currentOrganization && !isSwitchingOrganization,
    // Avoid duplicate network calls when user is preloaded during org switch.
    staleTime: 30_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  return null;
};
