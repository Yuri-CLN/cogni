'use client';

import type { ColumnDef } from '@tanstack/react-table';
import React, { useMemo } from 'react';
import type { BatchEditAssignmentData } from './types';
import type { FileInfo } from './utils';
import { type ChangeRecord } from '@/components/ui';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import type { Assignment } from '@/types/AppData';
import { truncateFilename } from '@/utils/stringUtils';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function asBatchRow(row: unknown): BatchEditAssignmentData | null {
  if (!isRecord(row)) return null;
  if (typeof row.present !== 'boolean') return null;
  if (typeof row.order !== 'number') return null;
  return row as unknown as BatchEditAssignmentData;
}

interface BatchEditAssignmentsTableProps {
  batchData: BatchEditAssignmentData[];
  assignments: Assignment[];
  changedCells: ChangeRecord[];
  accumulatedEdits: ChangeRecord[];
  onRowClick: (index: number) => void;
  getFileInfo: (assignment: Assignment) => FileInfo;
  getFileName: (fileId: number | null, projectId: string) => string;
  projectId: string;
  users: Array<{ id: number; name?: string; email?: string; photo_url?: string }>;
  formatAuxLinkorder: (auxLinkorder: string | null) => string;
  loading?: boolean;
  // Load More props
  hasNextPage?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  loadedCount?: number;
  pageSize?: number;
  // Selected row
  selectedRowIndex?: number | null;
}

// Field mapping between ChangeRecord.field_name and column accessorKeys
const FIELD_MAPPING: Record<string, string> = {
  id: 'id',
  input_file_reference: 'file_id',
  assignment_type: 'typeAndLanguage',
  share_ticket_id: 'linked_tickets',
  communication_ticket: 'communication_ticket',
  assigned_resource_id: 'assigned_resource_id',
  target_date: 'target_date',
  description: 'description',
  title: 'description', // title maps to description column
};

export const BatchEditAssignmentsTable: React.FC<BatchEditAssignmentsTableProps> = ({
  batchData,
  assignments,
  changedCells,
  accumulatedEdits,
  onRowClick,
  getFileName,
  projectId,
  users,
  loading = false,
  hasNextPage = false,
  isLoadingMore = false,
  onLoadMore,
  loadedCount,
  pageSize = 100,
  selectedRowIndex = null,
}) => {
  // Helper function to get cell className based on changes
  const getCellClassName = (
    row: unknown,
    rowIndex: number | undefined,
    fieldName: string,
  ): string => {
    const batchRow = asBatchRow(row);
    if (!batchRow) return '';
    const safeRowIndex = typeof rowIndex === 'number' ? rowIndex : 0;
    const isNewRow = !batchRow.present;
    const hasChanges =
      changedCells.some(
        (c) => c.rowIndex === safeRowIndex && FIELD_MAPPING[c.field_name] === fieldName,
      ) ||
      accumulatedEdits.some(
        (c) => c.rowIndex === safeRowIndex && FIELD_MAPPING[c.field_name] === fieldName,
      );

    const classes: string[] = [];
    if (hasChanges) {
      classes.push('batch-edit-cell--changed');
    }
    if (!isNewRow && hasChanges) {
      classes.push('batch-edit-cell--blink');
    }
    if (!isNewRow) {
      classes.push('batch-edit-cell--existing');
    } else {
      classes.push('batch-edit-cell--new');
    }

    return classes.join(' ');
  };

  // Define columns
  const columns = useMemo<ColumnDef<BatchEditAssignmentData>[]>(
    () => [
      {
        id: 'id',
        header: 'ID',
        enableSorting: false,
        accessorFn: (row) => (row.present ? row.id || '-' : `N${row.order || '-'}`),
        meta: {
          cell: {
            variant: 'id',
            size: '3xsmall',
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(row, typeof rowIndex === 'number' ? rowIndex : undefined, 'id'),
          size: 50,
          minSize: 50,
          maxSize: 'auto',
        },
      },
      {
        id: 'file_id',
        header: 'File',
        enableSorting: false,
        accessorFn: (row) => {
          if (!row.file_id) return '-';
          return truncateFilename(getFileName(row.file_id, projectId), 20, 10, 7);
        },
        meta: {
          cell: {
            variant: 'fileName',
            truncate: true,
            filename: (row: unknown) => {
              const r = asBatchRow(row);
              if (!r?.file_id) return undefined;
              return getFileName(r.file_id, projectId);
            },
            size: '2xsmall',
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(row, typeof rowIndex === 'number' ? rowIndex : undefined, 'file_id'),
          size: 150,
          minSize: 150,
          maxSize: '1fr',
        },
      },
      {
        id: 'typeAndLanguage',
        header: 'Type & Languages',
        enableSorting: false,
        meta: {
          cell: {
            variant: 'typeAndLanguage',
            className: 'data-cell__type-and-language--grow',
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(
              row,
              typeof rowIndex === 'number' ? rowIndex : undefined,
              'typeAndLanguage',
            ),
          size: 200,
          minSize: 200,
          maxSize: '1fr',
        },
      },
      {
        id: 'linked_tickets',
        header: 'Linked #',
        enableSorting: false,
        accessorFn: (row) => {
          if (!row.linked_tickets || row.linked_tickets.length === 0) return '-';
          return row.linked_tickets
            .map((link) => (link.type === 'new' ? `N${link.id}` : String(link.id)))
            .join(',');
        },
        meta: {
          cell: {
            variant: 'text',
            size: '2xsmall',
            emptyText: '—',
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(
              row,
              typeof rowIndex === 'number' ? rowIndex : undefined,
              'linked_tickets',
            ),
          size: 80,
          minSize: 80,
          maxSize: 'auto',
        },
      },
      {
        id: 'communication_ticket',
        header: 'Comm #',
        enableSorting: false,
        accessorFn: (row) => {
          if (row.present) {
            return row.communication_ticket?.id || '-';
          }
          return `N${row.communication_ticket?.id || '-'}`;
        },
        meta: {
          cell: {
            variant: 'text',
            size: '2xsmall',
            emptyText: '—',
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(
              row,
              typeof rowIndex === 'number' ? rowIndex : undefined,
              'communication_ticket',
            ),
          size: 70,
          minSize: 70,
          maxSize: 'auto',
        },
      },
      {
        id: 'assigned_resource_id',
        header: 'Resource ID',
        enableSorting: false,
        accessorFn: (row) => row.assigned_resource_id,
        meta: {
          cell: {
            size: '3xsmall',
            variant: 'user',
            avatarOnly: true,
            iconSize: 'xsmall',
            user: (row: unknown) => {
              const r = asBatchRow(row);
              const assignedKey =
                r?.assigned_resource_id === null || r?.assigned_resource_id === undefined
                  ? ''
                  : String(r.assigned_resource_id);

              // First try to find the user in the users context
              const userFromContext = assignedKey
                ? users.find((u) => String(u.id) === assignedKey)
                : undefined;
              if (userFromContext) return userFromContext;
              // Fallback: Look in the assignment's resource_user or assignee
              const assignmentId = r?.id;
              const assignment =
                typeof assignmentId === 'number'
                  ? assignments.find((a) => a.id === assignmentId)
                  : undefined;
              return assignment?.resource_user || assignment?.assignee || null;
            },
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(
              row,
              typeof rowIndex === 'number' ? rowIndex : undefined,
              'assigned_resource_id',
            ),
          size: 70,
          minSize: 70,
          maxSize: 'auto',
        },
      },
      {
        id: 'target_date',
        header: 'Due Date',
        enableSorting: false,
        accessorFn: (row) => row.target_date,
        meta: {
          cell: {
            variant: 'targetDate',
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(
              row,
              typeof rowIndex === 'number' ? rowIndex : undefined,
              'target_date',
            ),
          size: 100,
          minSize: 100,
          maxSize: 'auto',
        },
      },
      {
        id: 'description',
        header: 'Description',
        enableSorting: false,
        accessorFn: (row) => row.description || row.title || '-',
        meta: {
          cell: {
            variant: 'text',
            size: '2xsmall',
            truncate: true,
          },
          cellClassName: (row: unknown, rowIndex: unknown) =>
            getCellClassName(
              row,
              typeof rowIndex === 'number' ? rowIndex : undefined,
              'description',
            ),
          size: 200,
          minSize: 150,
          maxSize: '2fr',
        },
      },
    ],
    [batchData, getFileName, projectId, users, assignments],
  );

  // Generate unique row IDs
  const getRowId = (row: BatchEditAssignmentData) => {
    if (row.present && row.id) {
      return String(row.id);
    }
    return `N${row.order}-${row.file_id}-${row.target_locale || 'none'}`;
  };

  // Handle row click - convert row to index
  const handleRowClick = (row: BatchEditAssignmentData) => {
    const index = batchData.findIndex((item) => item === row);
    if (index !== -1) {
      onRowClick(index);
    }
  };

  // Get row className for selected row highlighting
  const getRowClassName = (_row: BatchEditAssignmentData, rowIndex: number) => {
    if (selectedRowIndex !== null && selectedRowIndex === rowIndex) {
      return 'batch-edit-row--selected';
    }
    return '';
  };

  return (
    <NewDataGrid<BatchEditAssignmentData, unknown>
      data={batchData}
      size='small'
      columns={columns}
      preferences={{ key: 'batch-edit-assignments-table' }}
      enableRowClick={true}
      enableSorting={false}
      enableFiltering={false}
      enablePagination={true}
      paginationType='load-more'
      pagination={{
        pageSize: pageSize,
        loadedCount: loadedCount ?? batchData.length,
        hasNextPage: hasNextPage,
        isFetchingNextPage: isLoadingMore,
        onLoadMore: onLoadMore,
      }}
      enableColumnVisibility={false}
      enableRowSelection={false}
      onRowClick={handleRowClick}
      getRowId={getRowId}
      getRowClassName={getRowClassName}
      emptyMessage='No assignments'
      scrollMode='table'
      stickyHeader={true}
      loading={loading}
      showSkeletonOnLoading={true}
      style={{
        fontSize: '0.75rem',
      }}
    />
  );
};
