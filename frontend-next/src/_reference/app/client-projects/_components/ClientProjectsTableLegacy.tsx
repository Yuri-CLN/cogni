'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { IconCalendar, IconClock } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React, { useCallback, useMemo } from 'react';
import { Table } from '@/components/Shared';
import { LocaleTag, StatusChip } from '@/components/ui';
import { DataCell } from '@/components/ui/DataCell/DataCell';
import { formatRelativeTime, formatTargetDate } from '@/utils/dateUtils';

interface CustomStatusNode {
  id: number;
  label?: string;
}

interface FileToTranslate {
  id: number;
  file_uuid?: string;
  file_name: string;
  file_size: number;
  file_type: string;
  word_count?: number;
  wordCount?: number;
  words?: number;
  source_language: string;
  target_languages: string[];
  methodology: string;
}

interface ProjectParameters {
  files_to_translate?: FileToTranslate[];
  [key: string]: unknown;
}

interface Project {
  id: number;
  title: string;
  target_languages: string[];
  parameters?: ProjectParameters;
  custom_status?: CustomStatusNode;
  target_date?: string;
  priority?: string;
  source_locale?: string;
  organization_id?: number;
  created_at: string;
  updated_at: string;
  status: string;
}

interface ClientProjectsTableLegacyProps {
  projects: Project[];
  searchQuery?: string;
  statusFilter?: string;
}

/**
 * Legacy table component for client projects.
 * Kept for reference but replaced by ClientProjectsDataGrid with NewDataGrid.
 * @deprecated Use ClientProjectsDataGrid instead
 */
const ClientProjectsTableLegacy = ({
  projects,
  searchQuery = '',
  statusFilter = 'all',
}: ClientProjectsTableLegacyProps) => {
  const router = useRouter();

  const handleProjectClick = useCallback(
    (projectId: number) => {
      router.push(`/client-projects/${projectId}`);
    },
    [router],
  );

  // Format files count and word count
  const formatFilesAndWords = (parameters?: ProjectParameters) => {
    const filesToTranslate = parameters?.files_to_translate || [];
    const filesCount = Array.isArray(filesToTranslate) ? filesToTranslate.length : 0;

    let totalWords = 0;
    if (Array.isArray(filesToTranslate)) {
      totalWords = filesToTranslate.reduce((sum: number, file: FileToTranslate) => {
        const wordCount = file?.word_count ?? file?.wordCount ?? file?.words ?? 0;
        return sum + (typeof wordCount === 'number' ? wordCount : 0);
      }, 0);
    }

    return { totalWords, filesCount };
  };

  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        enableSorting: true,
        cell: (info) => (
          <div
            style={{
              color: 'var(--gray-11)',
              fontSize: '12px',
              fontWeight: '500',
              textAlign: 'center',
            }}
          >
            {String(info.getValue())}
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        cell: ({ row }) => (
          <StatusChip
            entityType='client-project'
            status={row.original.custom_status?.label || row.original.status || ''}
            size='small'
          />
        ),
      },
      {
        accessorKey: 'title',
        header: 'Project',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          return (
            <div
              style={{
                fontWeight: '500',
                color: 'var(--gray-12)',
                fontSize: '14px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minWidth: 0,
                width: '100%',
              }}
              title={project.title}
            >
              {project.title}
            </div>
          );
        },
      },
      {
        id: 'filesCount',
        header: 'Files',
        enableSorting: true,
        sortingFn: (rowA, rowB) => {
          const a = formatFilesAndWords(rowA.original.parameters).filesCount || 0;
          const b = formatFilesAndWords(rowB.original.parameters).filesCount || 0;
          return a - b;
        },
        cell: ({ row }) => {
          const fileData = formatFilesAndWords(row.original.parameters);
          return <DataCell type='filesCount' value={fileData.filesCount || 0} showIcon={true} />;
        },
      },
      {
        id: 'wordsCount',
        header: 'Words',
        enableSorting: true,
        sortingFn: (rowA, rowB) => {
          const a = formatFilesAndWords(rowA.original.parameters).totalWords || 0;
          const b = formatFilesAndWords(rowB.original.parameters).totalWords || 0;
          return a - b;
        },
        cell: ({ row }) => {
          const fileData = formatFilesAndWords(row.original.parameters);
          return <DataCell type='wordsCount' value={fileData.totalWords || 0} showIcon={true} />;
        },
      },
      {
        accessorKey: 'updated_at',
        header: 'Last Updated',
        enableSorting: true,
        cell: (info) => {
          const dateString = info.getValue() as string;
          return (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--gray-11)',
                fontSize: '13px',
              }}
            >
              <IconClock size={12} />
              {formatRelativeTime(dateString)}
            </div>
          );
        },
      },
      {
        accessorKey: 'target_date',
        header: 'Target Date',
        enableSorting: true,
        cell: (info) => {
          const targetDate = info.getValue() as string | undefined;
          return (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--gray-11)',
                fontSize: '13px',
              }}
            >
              <IconCalendar size={12} />
              {targetDate ? formatTargetDate(targetDate).formatted : 'Not set'}
            </div>
          );
        },
      },
      {
        accessorKey: 'target_languages',
        header: 'Languages',
        enableSorting: false,
        cell: ({ row }) => {
          const languages = row.original.target_languages || [];
          return (
            <div
              style={{
                display: 'flex',
                gap: '4px',
                alignItems: 'center',
                maxWidth: '320px',
                flexWrap: 'nowrap',
                whiteSpace: 'nowrap',
              }}
            >
              {languages.length > 0 ? (
                <>
                  {languages
                    .filter((lang) => lang && typeof lang === 'string')
                    .slice(0, 2)
                    .map((lang, index) => (
                      <LocaleTag key={index} localeCode={lang} size='small' variant='table' />
                    ))}
                  {languages.length > 2 && (
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: 'var(--gray-10)',
                      }}
                    >
                      +{languages.length - 2}
                    </span>
                  )}
                </>
              ) : (
                <span style={{ color: 'var(--gray-11)', fontSize: '12px' }}>No languages</span>
              )}
            </div>
          );
        },
      },
    ],
    [],
  );

  const externalFilter = React.useCallback(
    (row: Project) => {
      const matchesSearch =
        !searchQuery ||
        (row.title &&
          typeof row.title === 'string' &&
          row.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (row.target_languages &&
          Array.isArray(row.target_languages) &&
          row.target_languages.some((lang) => {
            if (typeof lang === 'string') {
              return lang.toLowerCase().includes(searchQuery.toLowerCase());
            }
            if (lang && typeof lang === 'object' && 'code' in lang) {
              const code = (lang as { code?: unknown }).code;
              if (typeof code === 'string') {
                return code.toLowerCase().includes(searchQuery.toLowerCase());
              }
            }
            return false;
          }));

      const statusValue: string | { label?: string; name?: string } | undefined =
        row.custom_status || row.status;
      let statusString = '';
      if (statusValue) {
        if (typeof statusValue === 'object') {
          statusString = statusValue.label || statusValue.name || '';
        } else if (typeof statusValue === 'string') {
          statusString = statusValue;
        }
      }

      const matchesStatus =
        statusFilter === 'all' ||
        !statusFilter ||
        statusString.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    },
    [searchQuery, statusFilter],
  );

  // Filter data before creating table
  const filteredData = React.useMemo(() => {
    if (!externalFilter) return projects;
    return projects.filter(externalFilter);
  }, [projects, externalFilter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
  });

  const filteredRowCount = table.getRowCount();
  const hasActiveFilters = searchQuery || (statusFilter && statusFilter !== 'all');

  if (projects.length === 0) {
    return (
      <div
        style={{
          padding: '40px',
          textAlign: 'center',
          color: 'var(--gray-11)',
          border: '1px solid var(--gray-6)',
          borderRadius: '8px',
        }}
      >
        No projects to display
      </div>
    );
  }

  return (
    <div
      className='client-projects-table-legacy'
      style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      {hasActiveFilters && filteredRowCount === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-11)' }}>
          No projects match your filters.
        </div>
      ) : (
        <Table<Project>
          table={table}
          data={filteredData}
          columns={columns}
          gridColumns='minmax(50px, 80px) minmax(100px, 140px) minmax(200px, 1fr) minmax(120px, 160px) minmax(120px, 160px) minmax(120px, 160px) minmax(180px, 220px)'
          enablePagination={false}
          rowClickable={true}
          onRowClick={(project) => {
            if (project?.id) {
              handleProjectClick(project.id);
            }
          }}
        />
      )}
    </div>
  );
};

export default ClientProjectsTableLegacy;
