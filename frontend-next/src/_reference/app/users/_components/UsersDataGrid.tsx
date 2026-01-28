'use client';

import { IconArrowRight } from '@tabler/icons-react';
import type { ColumnDef } from '@tanstack/react-table';
import React, { useMemo } from 'react';
import { buildUsersColumns } from './usersColumns';
import { Button, Flex, Text } from '@/components/ui';
import { ActionButtonCellSkeleton } from '@/components/ui/DataCell/DataCell';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import type { User } from '@/types/AppData';

interface UsersDataGridProps {
  users: User[];
  isLoading: boolean;
  isFetching: boolean;
  onRowClick?: (user: User) => void;
  totalUsers?: number;
  filteredCount?: number;
  addUserButton?: React.ReactNode;
}

export function UsersDataGrid({
  users,
  isLoading,
  isFetching,
  onRowClick: _onRowClick,
  totalUsers,
  filteredCount,
  addUserButton,
}: UsersDataGridProps) {
  const currentOrganization = useAppSelector(selectCurrentOrganization);

  const filteredUsers = useMemo(() => {
    return [...users];
  }, [users]);

  // Columns for NewDataGrid
  const columns = useMemo<ColumnDef<User>[]>(() => {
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
    <NewDataGrid<User, unknown>
      data={filteredUsers}
      columns={columns}
      preferences={{ key: 'users-table' }}
      // Show skeleton during initial load and background refetch to avoid flashing empty state.
      loading={isLoading || isFetching}
      enableSorting={true}
      enableFiltering={false}
      enablePagination={true}
      enableColumnVisibility={true}
      enableRowSelection={false}
      pageSizeOptions={[10, 25, 50, 100]}
      style={{
        marginBottom: 'var(--space-4)',
      }}
      // onRowClick={onRowClick} // NOTE: Its old feature
      getRowId={(row) => {
        if (row.id !== undefined && row.id !== null) {
          return String(row.id);
        }
        return `invalid-${Math.random()}`;
      }}
      searchPlaceholder='Search users...'
      emptyMessage='No users found'
      scrollMode='table'
      stickyHeader={true}
      toolbarRightSlot={
        <Flex align='center' gap='3'>
          {(totalUsers !== undefined || filteredCount !== undefined) && (
            <Text size='small' color='gray'>
              {filteredCount !== undefined && totalUsers !== undefined
                ? `${filteredCount} of ${totalUsers} users`
                : totalUsers !== undefined
                  ? `${totalUsers} users`
                  : ''}
            </Text>
          )}
          {addUserButton}
        </Flex>
      }
    />
  );
}
