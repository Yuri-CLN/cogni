import type { ColumnDef } from '@tanstack/react-table';
import { normalizeStatus } from '@/components/ui/StatusChip/config';
import type { User } from '@/types/AppData';

function getUserLanguages(user: User): string[] {
  const languagesSource: string[] = [];
  if (Array.isArray(user.languages)) languagesSource.push(...user.languages);
  if (Array.isArray(user.details?.languages)) languagesSource.push(...user.details.languages);
  return Array.from(new Set(languagesSource.filter((l) => typeof l === 'string' && l.trim())));
}

function getCurrentOrgRole(user: User, currentOrganizationId?: string): string {
  if (!currentOrganizationId) return '';
  const role = user.athena_roles?.[currentOrganizationId];
  return role ? normalizeStatus(role) : '';
}

/**
 * Shared Users columns for both table view and cards view.
 *
 * - Includes additional fields as defaultHidden columns so users can enable them if needed.
 * - Adds `meta.filter` so Rule Builder can filter by these fields even if columns are hidden.
 */
export function buildUsersColumns(currentOrganizationId?: string): ColumnDef<User>[] {
  return [
    {
      id: 'name',
      header: 'Name',
      enableSorting: true,
      accessorFn: (row) => row.name || row.email || '',
      sortingFn: (rowA, rowB) => {
        const nameA = rowA.original.name || rowA.original.email || '';
        const nameB = rowB.original.name || rowB.original.email || '';
        return nameA.localeCompare(nameB);
      },
      meta: {
        cell: {
          variant: 'userName',
          user: (row: User) => ({
            id: row.id,
            name: row.name,
            email: row.email,
            avatar: row.photo_url,
          }),
          showAvatar: true,
          href: (row: User) => `/users/${row.id}`,
          asLink: 'next',
        },
        size: '1fr',
      },
    },
    {
      accessorKey: 'email',
      header: 'Email',
      enableSorting: true,
      meta: {
        cell: {
          variant: 'email',
          truncate: true,
          size: '2xsmall',
        },
        size: '1fr',
      },
    },
    {
      id: 'role',
      header: 'Role',
      enableSorting: true,
      accessorFn: (row) => getCurrentOrgRole(row, currentOrganizationId),
      meta: {
        cell: {
          variant: 'status',
          entityType: 'user',
          status: (row: User) => getCurrentOrgRole(row, currentOrganizationId),
          label: (row: User) => {
            if (!currentOrganizationId) return '';
            return row.athena_roles?.[currentOrganizationId] || '';
          },
        },
        size: 230,
      },
    },
    {
      id: 'languages',
      header: 'Languages',
      enableSorting: false,
      accessorFn: (row) => getUserLanguages(row),
      meta: {
        // Visible by default in table view
        filter: {
          type: 'tags',
          filterable: true,
          accessor: (row: User) => getUserLanguages(row),
        },
        cell: {
          variant: 'languages',
          maxVisible: 2,
          chipSize: 'xsmall',
        },
        size: 180,
      },
    },
    {
      id: 'access',
      header: 'Athena Access',
      enableSorting: true,
      accessorFn: (row) => (row.access_to_athena ? 'access_to_athena' : 'no_athena_access'),
      meta: {
        // Visible by default in table view
        filter: {
          type: 'boolean',
          filterable: true,
          accessor: (row: User) => Boolean(row.access_to_athena),
        },
        cell: {
          variant: 'status',
          entityType: 'user',
          status: (row: User) => (row.access_to_athena ? 'access_to_athena' : 'no_athena_access'),
        },
        size: 200,
      },
    },
    {
      id: 'active',
      header: 'Active',
      enableSorting: true,
      accessorFn: (row) => Boolean(row.active),
      meta: {
        defaultHidden: true,
        filter: {
          type: 'boolean',
          filterable: true,
          accessor: (row: User) => Boolean(row.active),
        },
        cell: {
          variant: 'boolean',
        },
        size: 110,
      },
    },
    {
      accessorKey: 'athena_last_login_at',
      header: 'Last Login',
      enableSorting: true,
      meta: {
        // Visible by default in table view
        filter: {
          type: 'datetime',
          filterable: true,
          accessor: (row: User) => row.athena_last_login_at ?? '',
        },
        cell: {
          variant: 'datetime',
          relative: true,
        },
        size: 'auto',
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Created',
      enableSorting: true,
      meta: {
        defaultHidden: true,
        filter: {
          type: 'datetime',
          filterable: true,
          accessor: (row: User) => row.created_at ?? '',
        },
        cell: {
          variant: 'datetime',
          relative: true,
        },
        size: 'auto',
      },
    },
    {
      accessorKey: 'updated_at',
      header: 'Updated',
      enableSorting: true,
      meta: {
        defaultHidden: true,
        filter: {
          type: 'datetime',
          filterable: true,
          accessor: (row: User) => row.updated_at ?? '',
        },
        cell: {
          variant: 'datetime',
          relative: true,
        },
        size: 'auto',
      },
    },
    {
      id: 'hc_roles',
      header: 'HC Roles',
      enableSorting: false,
      accessorFn: (row) => row.hc_roles ?? [],
      meta: {
        defaultHidden: true,
        filter: {
          type: 'tags',
          filterable: true,
          accessor: (row: User) => row.hc_roles ?? [],
        },
        cell: {
          variant: 'chips',
          maxVisible: 2,
          chipSize: 'xsmall',
        },
        size: 220,
      },
    },
  ];
}

export function buildUsersTableColumns(currentOrganizationId?: string): ColumnDef<User>[] {
  return buildUsersColumns(currentOrganizationId);
}
