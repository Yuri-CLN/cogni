'use client';

import { Tooltip } from '@radix-ui/themes';
import {
  IconArrowRight,
  IconKey,
  IconLayoutGrid,
  IconPlus,
  IconTable,
  IconUserCheck,
  IconUsers,
} from '@tabler/icons-react';
import { useEffect, useMemo, useState } from 'react';
import { UserCard } from './_components/UserCard';
import { UsersCardsSkeleton } from './_components/UsersCardsSkeleton';
import { StatCard } from '@/app/review-bids/_components/StatCard';
import {
  Button,
  CardHeader,
  Container,
  Dialog,
  EmptyContent,
  Flex,
  SegmentedControl,
  Text,
  TextField,
  VisuallyHidden,
} from '@/components/ui';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import { ROUTES } from '@/constants/routes';
import { useAccess } from '@/hooks';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { ACCESS_KEYS } from '@/permissions';
import { getUsersFn } from '@/services/queriesFn/usersFn';
import { createUser } from '@/services/user.service';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import type { User } from '@/types/AppData';
import { useApiQuery } from '@/utils/reactQueryUtils';
import { useViewMode } from '@/utils/useViewMode';
import type { ColumnDef } from '@tanstack/react-table';
import { buildUsersColumns } from './_components/usersColumns';
import { ActionButtonCellSkeleton } from '@/components/ui/DataCell/DataCell';

export default function UsersPage() {
  useRouteGuard(ROUTES.USERS);

  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const { canManage } = useAccess(ACCESS_KEYS.USERS);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [addUserEmail, setAddUserEmail] = useState('');

  // Use universal view mode hook
  const { viewMode, handleViewModeChange } = useViewMode({
    storageKey: 'users-view-mode',
    defaultView: 'cards',
    validViews: ['cards', 'table'] as const,
    alwaysIncludeQueryParam: true,
  });

  const {
    data: usersData,
    isLoading: usersLoading,
    isFetching: usersFetching,
    refetch: refreshUsers,
  } = useApiQuery<{
    users: User[];
    total_count: number;
  }>(['users', currentOrganization?.id], () => getUsersFn(undefined), {
    enabled: !!currentOrganization?.id,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
  });

  const users = useMemo(() => usersData?.users || [], [usersData?.users]);

  // Calculate statistics
  const totalUsers = users.length;
  const withAthenaAccess = users.filter((user) => user.access_to_athena).length;
  const activeUsers = users.filter((user) => {
    if (!user.athena_last_login_at) return false;
    const lastLogin = new Date(user.athena_last_login_at);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return lastLogin >= thirtyDaysAgo;
  }).length;

  useEffect(() => {
    console.log('[UsersPage] Current Organization:', currentOrganization);
  }, [currentOrganization]);

  useEffect(() => {
    if (usersData) {
      console.log('[UsersPage] Users data:', {
        usersCount: users.length,
        totalCount: usersData.total_count,
        usersArray: users,
      });
    }
  }, [usersData, users]);

  const handleAddUser = async () => {
    if (!addUserEmail.trim() || !currentOrganization?.id) {
      return;
    }

    try {
      const newUserData = {
        email: addUserEmail,
        name: addUserEmail.split('@')[0] ?? addUserEmail,
        organization_id: Number(currentOrganization.id),
        access_to_athena: false,
        athena_roles: {
          [String(currentOrganization.id)]: 'Translator',
        },
      } satisfies Partial<Omit<User, 'id'>>;

      await createUser(newUserData as Omit<User, 'id'>);

      setShowAddUserModal(false);
      setAddUserEmail('');
      await refreshUsers();
    } catch (error) {
      console.error('Error adding user:', error);
    }
  };

  const addUserButton = (
    <Tooltip content='You don’t have permission' open={canManage ? false : undefined}>
      <Button
        disabled={!canManage}
        variant='contained'
        size='small'
        startIcon={<IconPlus size={16} />}
        onClick={() => setShowAddUserModal(true)}
      >
        Add User
      </Button>
    </Tooltip>
  );

  const usersCardsColumns = useMemo<ColumnDef<User>[]>(() => {
    const orgId = currentOrganization?.id ? String(currentOrganization.id) : undefined;
    return [
      ...buildUsersColumns(orgId),
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        enableResizing: false,
        meta: {
          systemColumn: true,
          size: 70,
          minSize: 60,
          enableResizing: false,
          align: 'center',
          header: {
            hideHeader: true,
          },
          cell: {
            variant: 'custom',
            render: (_value: unknown, row: User) => {
              if (
                row.id === undefined ||
                row.id === null ||
                (typeof row.id !== 'number' && typeof row.id !== 'string')
              ) {
                return null;
              }
              return (
                <Button
                  variant='ghost'
                  color='default'
                  size='medium'
                  isIconOnly
                  href={`/users/${row.id}`}
                  asLink='next'
                  aria-label={`Open user ${row.id}`}
                >
                  <IconArrowRight />
                </Button>
              );
            },
            skeleton: ActionButtonCellSkeleton,
            skeletonProps: { size: 'xsmall' },
          },
        },
      },
    ];
  }, [currentOrganization?.id]);

  return (
    <Container size='expand' className='projects__section page__container'>
      <CardHeader
        divider
        size='large'
        cardTitle='Users'
        description='Manage team members, assign roles, and control access to Athena'
        style={{ alignItems: 'end' }}
        endSlot={
          <Flex direction='column' gap='3' style={{ width: '100%' }}>
            <Flex
              a='end'
              style={{
                // gridTemplateColumns: '1fr auto auto auto',
                gap: 'var(--space-2)',
                width: '100%',
                alignItems: 'center',
              }}
            >
              <VisuallyHidden>
                <StatCard
                  icon={<IconUsers />}
                  label='Total Users'
                  value={totalUsers}
                  iconColor='default'
                />
                <StatCard
                  icon={<IconKey />}
                  label='With Athena Access'
                  value={withAthenaAccess}
                  iconColor='success'
                />
                <StatCard
                  icon={<IconUserCheck />}
                  label='Active Users (30d)'
                  value={activeUsers}
                  iconColor='info'
                />
              </VisuallyHidden>
              <SegmentedControl
                items={[
                  { value: 'cards', label: 'Cards', icon: <IconLayoutGrid size={16} /> },
                  { value: 'table', label: 'Table', icon: <IconTable size={16} /> },
                ]}
                value={viewMode}
                onValueChange={(value) => handleViewModeChange(value as 'cards' | 'table')}
                size='medium'
              />
            </Flex>
          </Flex>
        }
      />

      <NewDataGrid<User, unknown>
        view={viewMode === 'cards' ? 'custom' : 'table'}
        data={users}
        columns={usersCardsColumns}
        // Single key => filters/rules/search/sorting/pagination state is not tied to view toggle.
        preferences={{ key: 'users-table' }}
        loading={usersLoading || usersFetching}
        showSkeletonOnLoading={true}
        customLoadingContent={viewMode === 'cards' ? <UsersCardsSkeleton /> : undefined}
        renderItem={
          viewMode === 'cards'
            ? ({ row }) => <UserCard user={row} currentOrganizationId={currentOrganization?.id} />
            : undefined
        }
        itemsContainerStyle={
          viewMode === 'cards'
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '12px',
              }
            : undefined
        }
        enableSorting={true}
        // Filters must be independent of view; keep enabled for both.
        enableFiltering={true}
        enablePagination={true}
        enableColumnVisibility={viewMode === 'table'}
        scrollMode={viewMode === 'table' ? 'table' : 'container'}
        stickyHeader={viewMode === 'table'}
        paginationType='standard'
        pageSizeOptions={[10, 25, 50, 100]}
        searchPlaceholder='Search users...'
        emptyMessage='No users found'
        customEmptyContent={
          <EmptyContent
            withIconBox
            variant='outlined'
            title='No users yet'
            description='Get started by adding your first team member. You can invite users, assign roles, and manage permissions.'
            icon={<IconUsers />}
            size='large'
            state='default'
          >
            {addUserButton}
          </EmptyContent>
        }
        sortingDropdown={
          viewMode === 'cards'
            ? {
                enabled: true,
                allowDirection: true,
                options: [
                  { id: 'name', label: 'Name' },
                  { id: 'role', label: 'Role' },
                  { id: 'athena_last_login_at', label: 'Last login' },
                  { id: 'access', label: 'Athena access' },
                ],
              }
            : undefined
        }
        toolbarRightSlot={
          <Flex align='center' gap='3'>
            <Text size='small' color='gray'>
              {users.length} users
            </Text>
            {addUserButton}
          </Flex>
        }
      />

      <Dialog.Root open={showAddUserModal} onOpenChange={setShowAddUserModal}>
        <Dialog.Content>
          <Dialog.Header title='Add User' />

          <Dialog.Body style={{ display: 'flex', gap: 'var(--space-4)' }}>
            <Dialog.Description>
              Enter a user email to add them to this organization as a Translator. If the user
              doesn't exist in Zendesk, they will be created.
            </Dialog.Description>
            <TextField
              label='User Email'
              placeholder='Enter user email'
              value={addUserEmail}
              onChange={(e) => setAddUserEmail(e.target.value)}
            />
          </Dialog.Body>
          <Dialog.Footer
            style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '20px' }}
          >
            <Button
              variant='outlined'
              onClick={() => {
                setShowAddUserModal(false);
                setAddUserEmail('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              onClick={() => {
                void handleAddUser();
              }}
            >
              Add User
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </Container>
  );
}
