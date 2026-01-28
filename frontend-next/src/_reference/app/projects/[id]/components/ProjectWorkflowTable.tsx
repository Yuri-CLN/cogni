'use client';

import type { ColumnDef } from '@tanstack/react-table';
import React, { useMemo } from 'react';
import type { DataTableColumnMeta } from '@/components/ui/NewDataGrid';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import type { Assignment } from '@/types/AppData';

interface ProjectWorkflowTableProps {
  assignments: Assignment[];
  onAssignmentClick: (assignment: Assignment) => void;
  projectId: string;
}

// Get file name from inbound_file (new API response)
const getFileName = (assignment: Assignment): string | null => {
  return assignment.inbound_file?.file_name || null;
};

export const ProjectWorkflowTable: React.FC<ProjectWorkflowTableProps> = ({
  assignments,
  onAssignmentClick,
  projectId: _projectId,
}) => {
  // Columns for NewDataGrid (with meta for automatic rendering)
  const columns = useMemo<ColumnDef<Assignment>[]>(
    () => [
      {
        id: 'id',
        header: 'ID',
        enableSorting: true,
        accessorFn: (row) => String(row.id),
        meta: {
          cell: {
            variant: 'id',
            underlinedLink: true,
            onLinkClick: (_e, row) => {
              onAssignmentClick(row as Assignment);
            },
          },
          size: 90,
        } as DataTableColumnMeta,
      },
      {
        accessorKey: 'title',
        header: 'Assignment Title',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'project',
            underlinedLink: true,
            onLinkClick: (_e, row) => {
              onAssignmentClick(row as Assignment);
            },
          },
          size: '1fr',
          minSize: 200,
        } as DataTableColumnMeta,
      },
      {
        id: 'typeAndLanguage',
        header: 'Type & Language',
        enableSorting: false,
        meta: {
          cell: {
            variant: 'typeAndLanguage',
            className: 'data-cell__type-and-language--grow',
          },
          size: 'auto',
        } as DataTableColumnMeta,
      },
      {
        id: 'fileName',
        header: 'File',
        enableSorting: false,
        accessorFn: (row: Assignment) => getFileName(row),
        meta: {
          cell: {
            size: '2xsmall',
            variant: 'fileName',
            filename: (row: unknown) => getFileName(row as Assignment) || undefined,
            showIcon: true,
            truncate: true,
            // compact: true,
            underlinedLink: true,
            onLinkClick: (_e: React.MouseEvent, row: unknown) => {
              onAssignmentClick(row as Assignment);
            },
            iconSize: 'xsmall',
          },
          size: '1fr',
          minSize: 200,
        } as unknown as DataTableColumnMeta,
      },
      {
        id: 'resource',
        header: 'Resource',
        enableSorting: false,
        accessorFn: (row) => row.resource_user || row.resource || null,
        meta: {
          cell: {
            variant: 'user',
            showEmail: false,
            user: (row) => (row as Assignment).resource_user || null,
          },
          size: 'auto',
          contentAlign: 'center',
        } as DataTableColumnMeta,
      },
      {
        id: 'target_date',
        header: 'Due Date',
        enableSorting: true,
        accessorFn: (row) => row.target_date ?? null,
        meta: {
          cell: {
            variant: 'targetDate',
          },
          size: 'auto',
          // minSize: 150,
        } as DataTableColumnMeta,
      },
      {
        accessorKey: 'updated_at',
        header: 'Updated',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'datetime',
            relative: true,
          },
          size: 'auto',
        } as DataTableColumnMeta,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        accessorFn: (row) => {
          const assignment = row;
          return assignment.custom_status || assignment.custom_status_label || assignment.status;
        },
        meta: {
          cell: {
            variant: 'status',
            entityType: 'assignment',
            status: (row) => {
              const assignment = row as Assignment;
              return (
                assignment.custom_status || assignment.custom_status_label || assignment.status
              );
            },
          },
          size: 140,
        } as DataTableColumnMeta,
      },
    ],
    [onAssignmentClick],
  );

  return (
    <NewDataGrid<Assignment, unknown>
      data={assignments}
      columns={columns}
      preferences={{ key: 'project-workflow-table' }}
      enableSorting={true}
      enableFiltering={true}
      enablePagination={true}
      enableColumnVisibility={true}
      enableRowSelection={false}
      paginationType='standard'
      pageSizeOptions={[10, 25, 50, 100]}
      getRowId={(row) => String(row.id)}
      searchPlaceholder='Search assignments...'
      emptyMessage='No assignments found'
      scrollMode='table'
      stickyHeader={true}
    />
  );
};
