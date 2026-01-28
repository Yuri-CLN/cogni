'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconChartBar,
  IconFileText,
  IconFilter,
  IconSearch,
  IconTable,
  IconTypography,
  IconX,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React, { useCallback, useMemo, useState } from 'react';
import { ColumnSettings, Table } from '@/components/Shared';
import {
  Badge,
  Button,
  LocaleTag,
  ProjectPriorityBadge,
  Select,
  StatusChip,
  TextField,
} from '@/components/ui';
import { type Project } from '@/types/AppData';
import { formatDate, formatRelativeTime, formatTargetDate } from '@/utils/dateUtils';
import { calculateTotalWordCount, formatWordCountCompact } from '@/utils/wordCountUtils';

interface ProjectsTableProps {
  projects: Project[];
  searchQuery?: string;
  statusFilter?: string;
  priorityFilter?: string;
  onSearchChange?: (value: string) => void;
  onStatusFilterChange?: (value: string) => void;
  onPriorityFilterChange?: (value: string) => void;
  statusOptions?: Array<{ value: string; label: string }>;
  priorityOptions?: Array<{ value: string; label: string }>;
  isFetchingNextPage?: boolean;
  totalCount?: number;
  hasNextPage?: boolean;
  onLoadMore?: () => void;
  currentView?: 'table' | 'dashboard';
  onViewChange?: (view: 'table' | 'dashboard') => void;
}

const ProjectsTable = ({
  projects,
  searchQuery = '',
  statusFilter = 'all',
  priorityFilter = 'all',
  onSearchChange,
  onStatusFilterChange,
  onPriorityFilterChange,
  statusOptions = [],
  priorityOptions = [],
  isFetchingNextPage = false,
  totalCount,
  hasNextPage = false,
  onLoadMore,
  currentView = 'table',
  onViewChange,
}: ProjectsTableProps) => {
  const router = useRouter();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const formatFilesCount = (count: number) => {
    return `${count} file${count !== 1 ? 's' : ''}`;
  };

  const handleProjectClick = useCallback(
    (projectId: string) => {
      router.push(`/projects/${projectId}`);
    },
    [router],
  );

  // TODO: NEED TO REFACTOR THIS TO USE DATACELLs

  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          const statusLabel =
            project.customStatus?.label || project.statusLabel || project.status || 'TODO';
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              <StatusChip entityType='project' status={statusLabel} size='medium' />
            </div>
          );
        },
      },
      {
        accessorKey: 'name',
        header: 'Project',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          return (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '4px 0',
                margin: '-4px 0',
                minWidth: 0,
                width: '100%',
              }}
            >
              <div style={{ minWidth: 0, flex: 1, width: '100%', overflow: 'hidden' }}>
                <div
                  style={{
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    color: 'var(--gray-12)',
                    marginBottom: '2px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    width: '100%',
                  }}
                  title={project.name || 'Untitled Project'}
                >
                  {project.name || 'Untitled Project'}
                </div>
                {project.description && (
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--gray-10)',
                      lineHeight: '1.3',
                      wordWrap: 'break-word',
                      whiteSpace: 'normal',
                      maxWidth: '100%',
                    }}
                  >
                    {project.description}
                  </div>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'priority',
        header: 'Priority',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          const priority = project.priority || 'normal';
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              {priority.toLowerCase() !== 'normal' ? (
                <ProjectPriorityBadge priority={priority} size='medium' />
              ) : (
                <Badge variant='surface' color='blue' size='medium'>
                  Normal
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        id: 'files',
        header: 'Files',
        enableSorting: true,
        sortingFn: (rowA, rowB) => {
          const a = rowA.original.filesCount || 0;
          const b = rowB.original.filesCount || 0;
          return a - b;
        },
        cell: ({ row }) => {
          const project = row.original;
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <IconFileText size={12} style={{ color: 'var(--gray-9)' }} />
                  <span>{formatFilesCount(project.filesCount || 0)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: 'var(--gray-9)',
                  }}
                >
                  <IconTypography size={10} style={{ color: 'var(--gray-8)' }} />
                  <span>
                    {calculateTotalWordCount(project) > 0
                      ? formatWordCountCompact(calculateTotalWordCount(project))
                      : '0'}
                  </span>
                </div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'updatedAt',
        header: 'Modified',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              <span style={{ fontSize: '0.875rem', lineHeight: '1.5', color: 'var(--gray-11)' }}>
                {project.updatedAt || project.lastChange
                  ? formatRelativeTime(project.updatedAt || project.lastChange)
                  : 'Unknown'}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'targetDate',
        header: 'Target Date',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          const targetInfo = formatTargetDate(project.targetDate || '');
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              <span
                style={{
                  fontSize: '0.875rem',
                  lineHeight: '1.5',
                  color: targetInfo.isOverdue
                    ? 'var(--red-11)'
                    : targetInfo.isToday
                      ? 'var(--orange-11)'
                      : targetInfo.isSoon
                        ? 'var(--amber-11)'
                        : 'var(--gray-11)',
                }}
              >
                {targetInfo.formatted}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'clientOrganization',
        header: 'Client Org.',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          const clientOrg =
            typeof project.clientOrganization === 'string'
              ? project.clientOrganization
              : project.clientOrganization?.name || '—';
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              <span
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--gray-11)',
                  display: 'block',
                  whiteSpace: 'nowrap',
                }}
              >
                {clientOrg}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'startDate',
        header: 'Start Date',
        enableSorting: true,
        cell: ({ row }) => {
          const project = row.original;
          const dateToShow = project.startDate || project.createdAt;
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              <span style={{ fontSize: '0.875rem', lineHeight: '1.5', color: 'var(--gray-11)' }}>
                {dateToShow ? formatDate(dateToShow, 'DD/MM/YYYY') : '—'}
              </span>
            </div>
          );
        },
      },
      {
        id: 'languages',
        header: 'Languages',
        enableSorting: false,
        cell: ({ row }) => {
          const project = row.original;
          return (
            <div style={{ padding: '4px 0', margin: '-4px 0' }}>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {(project.translate || []).slice(0, 3).map((lang, index) => (
                  <LocaleTag key={index} localeCode={lang} size='small' variant='table' />
                ))}
                {(project.translate || []).length > 3 && (
                  <span
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--gray-10)',
                      alignSelf: 'center',
                    }}
                  >
                    +{(project.translate || []).length - 3}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
    ],
    [],
  );

  // Data is already filtered at the page level, so we use it directly
  const filteredData = React.useMemo(() => {
    return projects;
  }, [projects]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
    manualFiltering: true, // Data is already filtered at page level
    initialState: {
      columnVisibility: {
        clientOrganization: true,
        startDate: true,
      },
    },
  });

  const filteredRowCount = table.getRowCount();
  const hasActiveFilters =
    searchQuery ||
    (statusFilter && statusFilter !== 'all') ||
    (priorityFilter && priorityFilter !== 'all');

  if (projects.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-11)' }}>
        No projects to display
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <AnimatePresence mode='wait'>
            {isSearchOpen ? (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 'auto', opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden', flexShrink: 0, minWidth: 0 }}
              >
                <div style={{ minWidth: '200px', maxWidth: '300px' }}>
                  <TextField
                    placeholder='Search projects...'
                    value={searchQuery}
                    onChange={(e) => onSearchChange?.(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                        e.preventDefault();
                      }
                      if (e.key === 'Escape') {
                        setIsSearchOpen(false);
                        onSearchChange?.('');
                      }
                    }}
                    onBlur={() => {
                      if (!searchQuery) {
                        setIsSearchOpen(false);
                      }
                    }}
                    startSlot={<IconSearch size={16} style={{ color: 'var(--gray-9)' }} />}
                    endSlot={
                      searchQuery ? (
                        <button
                          type='button'
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onSearchChange?.('');
                            setIsSearchOpen(false);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--red-9)',
                            borderRadius: '4px',
                            marginRight: '4px',
                          }}
                          aria-label='Clear search'
                        >
                          <IconX size={14} />
                        </button>
                      ) : null
                    }
                    size='medium'
                    variant='outlined'
                    autoFocus
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key='search-button'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ flexShrink: 0 }}
              >
                <Button
                  variant='ghost'
                  size='small'
                  onClick={() => setIsSearchOpen(true)}
                  startIcon={<IconSearch size={16} />}
                  className='tanstack-table__column-settings-button'
                >
                  Search
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            variant='ghost'
            size='small'
            className={clsx('tanstack-table__column-settings-button')}
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            startIcon={<IconFilter size={16} />}
          >
            Filters
          </Button>
          <ColumnSettings table={table} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {totalCount !== undefined && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--gray-11)',
                  whiteSpace: 'nowrap',
                }}
              >
                Loaded {projects.length} / {totalCount} projects
              </span>
              {hasNextPage && onLoadMore && (
                <Button
                  variant='outlined'
                  size='small'
                  onClick={onLoadMore}
                  disabled={isFetchingNextPage}
                >
                  Add more projects
                </Button>
              )}
            </div>
          )}
          {onViewChange && (
            <>
              <span style={{ color: 'var(--gray-8)', fontSize: '0.875rem' }}>|</span>
              <div
                style={{
                  display: 'flex',
                  gap: '0',
                  alignItems: 'center',
                  background: 'var(--gray-3)',
                  borderRadius: '6px',
                  border: '1px solid var(--gray-6)',
                  overflow: 'hidden',
                }}
              >
                <button
                  onClick={() => onViewChange('table')}
                  style={{
                    padding: '8px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: currentView === 'table' ? 'var(--gray-1)' : 'transparent',
                    border: 'none',
                    borderBottom:
                      currentView === 'table'
                        ? '2px solid var(--accent-9)'
                        : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  <IconTable size={18} />
                  Table
                </button>
                <button
                  onClick={() => onViewChange('dashboard')}
                  style={{
                    padding: '8px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: currentView === 'dashboard' ? 'var(--gray-1)' : 'transparent',
                    border: 'none',
                    borderBottom:
                      currentView === 'dashboard'
                        ? '2px solid var(--accent-9)'
                        : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  <IconChartBar size={18} />
                  Dashboard
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <AnimatePresence>
        {isFiltersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              overflow: 'hidden',
              width: 'fit-content',
            }}
          >
            <div
              style={{
                padding: '12px',
                border: '1px solid var(--gray-6)',
                borderRadius: '8px',
                backgroundColor: 'var(--gray-2)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div
                style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'nowrap' }}
              >
                <div style={{ minWidth: '150px', maxWidth: '180px' }}>
                  <Select
                    placeholder='Filter by status'
                    value={statusFilter}
                    onValueChange={onStatusFilterChange || (() => {})}
                    options={statusOptions}
                    size='medium'
                    variant='outlined'
                  />
                </div>
                <div style={{ minWidth: '150px', maxWidth: '180px' }}>
                  <Select
                    placeholder='Filter by priority'
                    value={priorityFilter}
                    onValueChange={onPriorityFilterChange || (() => {})}
                    options={priorityOptions}
                    size='medium'
                    variant='outlined'
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {hasActiveFilters && filteredRowCount === 0 && !isFetchingNextPage ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-11)' }}>
          No projects match your filters.
        </div>
      ) : (
        <div
          style={{
            width: '100%',
            maxWidth: '100%',
            overflowX: 'auto',
            minWidth: 0,
          }}
          onClick={(e) => {
            const target = e.target as HTMLElement;
            // Don't navigate if clicking on interactive elements
            if (
              target.closest('button') ||
              target.closest('a') ||
              target.closest('input') ||
              target.closest('select') ||
              target.closest('[role="button"]') ||
              target.closest('[role="menu"]') ||
              target.closest('[role="menuitem"]')
            ) {
              return;
            }
            const row = target.closest('.table__row');
            if (row) {
              const rowId = row.getAttribute('data-row-id');
              if (rowId) {
                const project = filteredData.find((p) => String(p.id) === rowId);
                if (project?.id) {
                  handleProjectClick(project.id);
                }
              }
            }
          }}
        >
          <Table<Project>
            table={table}
            data={filteredData}
            columns={columns}
            enablePagination={false}
            gridColumns='auto minmax(300px, 1fr) minmax(80px, 1fr) minmax(100px, 1fr) minmax(120px, 1fr) minmax(110px, 1fr) minmax(120px, 1fr) minmax(110px, 1fr) minmax(150px, 1fr)'
            rowClickable={true}
            scrollType='auto'
            style={{ width: '100%', minWidth: 'fit-content' }}
          />
        </div>
      )}
    </div>
  );
};

export default ProjectsTable;
