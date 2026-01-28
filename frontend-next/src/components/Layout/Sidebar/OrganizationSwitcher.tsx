'use client';

import { Flex } from '@radix-ui/themes';
import { useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { IconBuilding, IconSelector } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { type FC, useEffect, useState } from 'react';
import {
  Avatar,
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ListItem,
  Spinner,
  Text,
} from '@/components/ui';
import { runWithAuthBarrier } from '@/lib/auth-barrier';
import { mapPermissionsToAccess } from '@/permissions';
import { getUserFn } from '@/services/queriesFn/userFn';
import { refreshOrganization } from '@/services/refresh-token.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectCurrentOrganization,
  selectOrganizations,
  selectOrganizationsError,
  selectOrganizationsLoading,
} from '@/store/selectors/organizationsSelectors';
import {
  setCurrentOrganization,
  setIsSwitchingOrganization,
} from '@/store/slices/organizationsSlice';
import {
  setAccess,
  setPermissions,
  setUser,
  setUserAccount,
  setUserRole,
} from '@/store/slices/userSlice';
import type { Organization } from '@/types/AppData';

export const OrganizationSwitcher: FC = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const organizationsError = useAppSelector(selectOrganizationsError);
  const organizations = useAppSelector(selectOrganizations);
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const organizationsLoading = useAppSelector(selectOrganizationsLoading);
  const [isMounted, setIsMounted] = useState(false);

  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleOrganizationChange = async (organizationId: string) => {
    try {
      const selectedOrg =
        organizations?.find((o) => String(o.zendesk_id) === String(organizationId)) || null;
      const orgUuid = selectedOrg?.uuid;

      if (!orgUuid) {
        throw new Error('Selected organization UUID is missing');
      }

      dispatch(setIsSwitchingOrganization(true));

      // Cancel in-flight queries to avoid post-switch responses applying to the wrong org.
      await queryClient.cancelQueries();

      // Clear user-derived state immediately to avoid rendering stale menu/permissions.
      dispatch(setPermissions(null));
      dispatch(setAccess(null));
      dispatch(setUserRole(null));
      dispatch(setUserAccount(null));

      await runWithAuthBarrier(async () => {
        // 1) Update server-side organization context (cookies/session).
        await refreshOrganization(organizationId);

        // 2) Update client organization state.
        dispatch(setCurrentOrganization(organizationId));

        // 3) Fetch the user exactly once for the new org and hydrate state.
        const userData = await queryClient.fetchQuery({
          queryKey: ['user', orgUuid],
          queryFn: async () => getUserFn(orgUuid),
          staleTime: 30_000,
        });

        dispatch(setUser(userData));

        if (userData?.account) {
          const { account } = userData;
          const permissions = account.role.permissions;
          dispatch(setUserAccount(account));
          dispatch(setPermissions(permissions));
          dispatch(setAccess(mapPermissionsToAccess(permissions)));

          const roleName = account.role?.name?.toLowerCase();
          const hasClientPermissions = permissions?.client?.some((p) => p.mode === 'manage');
          const hasPmPermissions = permissions?.pm?.some((p) => p.mode === 'manage');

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
      });

      dispatch(setIsSwitchingOrganization(false));
      setTimeout(() => router.push('/'), 0);
    } catch (error) {
      console.error('Failed to change organization:', error);
      dispatch(setIsSwitchingOrganization(false));
    }
  };

  // Prevent hydration mismatch by rendering a consistent button on server
  // This ensures server and client render the same content until mounted
  if (!isMounted) {
    return (
      <Button
        fullWidth
        variant='surface'
        className={clsx('organization-switcher__trigger')}
        disabled
        startIcon={<IconBuilding />}
      >
        Loading...
      </Button>
    );
  }

  if (organizationsError) {
    return (
      <Button
        fullWidth
        variant='surface'
        className={clsx('organization-switcher__trigger')}
        disabled
        startIcon={<IconBuilding />}
      >
        Error loading
      </Button>
    );
  }

  if (organizations && organizations.length === 0) {
    return (
      <Button
        fullWidth
        variant='surface'
        className={clsx('organization-switcher__trigger')}
        disabled
        startIcon={<IconBuilding style={{ marginRight: 'var(--space-1)' }} />}
      >
        No organizations
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button
          fullWidth
          variant='surface'
          className={clsx('organization-switcher__trigger hover-effect')}
          aria-label='Switch organization'
          startIcon={organizationsLoading ? <Spinner /> : <IconBuilding />}
          endIcon={
            <Flex gap='2'>
              <Avatar
                fallback={currentOrganization?.name?.[0]}
                alt={currentOrganization?.name}
                size='xsmall'
                className='organization-switcher__avatar'
              />
              <IconSelector />
            </Flex>
          }
          labelProp={{
            truncate: true,
            className: 'organization-switcher__name',
          }}
        >
          {organizationsLoading ? 'Loading...' : currentOrganization?.name}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        variant='soft'
        className='organization-switcher__menu'
        sideOffset={4}
        align='start'
      >
        <DropdownMenuItem asChild disabled>
          <Text size='3xsmall'>Selected organization</Text>
          {/*<ListItem disabled primary='Selected organization' primaryProps={{ size: '3xsmall' }} />*/}
        </DropdownMenuItem>
        {organizations?.map((org: Organization) => (
          <DropdownMenuItem
            asChild
            key={org.zendesk_id}
            onClick={() => {
              void handleOrganizationChange(String(org.zendesk_id));
            }}
          >
            <ListItem
              startIcon={
                <Checkbox
                  checked={String(org.zendesk_id) === String(currentOrganization?.zendesk_id)}
                />
              }
              endIcon={
                <Avatar
                  variant='outlined'
                  fallback={org.name[0]}
                  alt={org.name}
                  size='small'
                  className='organization-switcher__avatar'
                />
              }
              primary={org.name}
              selected={String(org.id) === String(currentOrganization?.zendesk_id)}
              className={clsx('organization-switcher__item', {
                'organization-switcher__item--selected':
                  String(org.zendesk_id) === String(currentOrganization?.zendesk_id),
              })}
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
