'use client';

import { IconArrowRight } from '@tabler/icons-react';
import type { ColumnDef } from '@tanstack/react-table';
import type React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui';
import { ActionButtonCellSkeleton } from '@/components/ui/DataCell/DataCell';
import type { DataTableProps } from '@/components/ui/NewDataGrid';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import {
  getClientProjectsPageFn,
  type IClientProjectData,
  type IClientProjectsPageResponse,
} from '@/services/queriesFn/clientProjectsFn';
import { useApiInfiniteQuery } from '@/utils/reactQueryUtils';

type DataGridView = NonNullable<DataTableProps<IClientProjectData, unknown>['view']>;

interface ClientProjectsDataGridProps {
  searchQuery: string;
  statusFilter: string;
  onRowClick?: (projectId: number) => void;
  organizationId?: string | number;
  loading?: boolean;
  onDataChange?: (data: IClientProjectData[]) => void;
  view?: DataGridView;
  renderItem?: DataTableProps<IClientProjectData, unknown>['renderItem'];
  itemsContainerStyle?: DataTableProps<IClientProjectData, unknown>['itemsContainerStyle'];
  customLoadingContent?: React.ReactNode;
  scrollMode?: DataTableProps<IClientProjectData, unknown>['scrollMode'];
  stickyHeader?: DataTableProps<IClientProjectData, unknown>['stickyHeader'];
  enableColumnVisibility?: DataTableProps<IClientProjectData, unknown>['enableColumnVisibility'];
}

const LOAD_MORE_PAGE_SIZE_STORAGE_KEY = 'client-projects-table-load-more-page-size';
const LOAD_MORE_AUTO_LOAD_STORAGE_KEY = 'client-projects-table-load-more-auto-load';
const DEFAULT_PAGE_SIZE = 25;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function getNumberId(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

function getCustomStatusLabel(customStatus: unknown): string | null {
  if (typeof customStatus === 'string') return customStatus;
  if (!isRecord(customStatus)) return null;
  const label = typeof customStatus.label === 'string' ? customStatus.label : null;
  const name = typeof customStatus.name === 'string' ? customStatus.name : null;
  return label ?? name ?? null;
}

function getWordCountFromFile(file: unknown): number {
  if (!isRecord(file)) return 0;
  const candidates: unknown[] = [file.word_count, file.wordCount, file.words];
  for (const c of candidates) {
    if (typeof c === 'number' && Number.isFinite(c)) return c;
  }
  return 0;
}

// Helper function to calculate files and words from project data
const getFilesAndWords = (project: IClientProjectData) => {
  const filesToTranslate = project.parameters?.files_to_translate || [];
  const filesCount = Array.isArray(filesToTranslate) ? filesToTranslate.length : 0;

  let totalWords = 0;
  if (Array.isArray(filesToTranslate)) {
    totalWords = filesToTranslate.reduce(
      (sum: number, file) => sum + getWordCountFromFile(file),
      0,
    );
  }

  return { fileCount: filesCount, wordCount: totalWords };
};

export function ClientProjectsDataGrid({
  searchQuery,
  statusFilter,
  onRowClick: _onRowClick,
  organizationId,
  loading: externalLoading,
  onDataChange,
  view = 'table',
  renderItem,
  itemsContainerStyle,
  customLoadingContent,
  scrollMode,
  stickyHeader,
  enableColumnVisibility,
}: ClientProjectsDataGridProps) {
  // Use default values for SSR hydration consistency
  // Will be updated from localStorage on client after mount
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
  const [autoLoad, setAutoLoad] = useState<boolean>(false);

  // Load page size and autoLoad from localStorage on client mount
  useEffect(() => {
    try {
      const storedPageSize = localStorage.getItem(LOAD_MORE_PAGE_SIZE_STORAGE_KEY);
      if (storedPageSize) {
        const parsedSize = parseInt(storedPageSize, 10);
        if (parsedSize > 0 && parsedSize !== DEFAULT_PAGE_SIZE) {
          setPageSize(parsedSize);
        }
      }
    } catch {
      // Ignore localStorage errors
    }

    try {
      const storedAutoLoad = localStorage.getItem(LOAD_MORE_AUTO_LOAD_STORAGE_KEY);
      if (storedAutoLoad !== null) {
        const parsedAutoLoad = storedAutoLoad === 'true';
        if (parsedAutoLoad !== false) {
          setAutoLoad(parsedAutoLoad);
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);
  const [internalStatusFilter, setInternalStatusFilter] = useState<string>(statusFilter || 'all');

  // Save page size to localStorage
  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    try {
      localStorage.setItem(LOAD_MORE_PAGE_SIZE_STORAGE_KEY, newPageSize.toString());
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  // Save autoLoad to localStorage
  const handleAutoLoadChange = useCallback((newAutoLoad: boolean) => {
    setAutoLoad(newAutoLoad);
    try {
      localStorage.setItem(LOAD_MORE_AUTO_LOAD_STORAGE_KEY, newAutoLoad.toString());
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  // Infinite query for Load More pagination
  const {
    data: projectsPageData,
    isLoading: loading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error: _queryError,
    isFetching,
  } = useApiInfiniteQuery<IClientProjectsPageResponse, Error, number>({
    queryKey: ['client-projects-table', organizationId, pageSize],
    queryFn: ({ pageParam = 1 }) => {
      if (!organizationId) {
        throw new Error('Organization ID is required');
      }
      return getClientProjectsPageFn({
        pageParam: pageParam,
        organization_id: organizationId.toString(),
        per_page: pageSize,
      });
    },
    enabled: !!organizationId,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.nextPage;
      return nextPage !== undefined && nextPage !== null ? nextPage : undefined;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });

  // Flatten all pages into a single array
  const allProjects = useMemo((): IClientProjectData[] => {
    if (loading && !projectsPageData) {
      return [];
    }

    if (!projectsPageData || !('pages' in projectsPageData)) return [];

    const pages = (projectsPageData as { pages: IClientProjectsPageResponse[] }).pages;

    if (!Array.isArray(pages) || pages.length === 0) {
      return [];
    }

    const allProjectsData = pages.flatMap((page: IClientProjectsPageResponse) => {
      if (!page || !page.projects || !Array.isArray(page.projects)) {
        return [];
      }
      return page.projects;
    });

    // Filter out records without valid id
    return allProjectsData.filter((project) => {
      if (!project || typeof project !== 'object') {
        return false;
      }

      const hasValidId =
        project.id !== undefined &&
        project.id !== null &&
        typeof project.id === 'number' &&
        !isNaN(project.id) &&
        project.id > 0;

      return hasValidId;
    });
  }, [projectsPageData, loading]);

  // Notify parent component about data changes
  useEffect(() => {
    if (onDataChange) {
      onDataChange(allProjects);
    }
  }, [allProjects, onDataChange]);

  // Sync internal status filter with external prop
  useEffect(() => {
    if (statusFilter !== undefined && statusFilter !== internalStatusFilter) {
      setInternalStatusFilter(statusFilter);
    }
  }, [statusFilter, internalStatusFilter]);

  // Filter data on client side
  const filteredData = useMemo(() => {
    if (loading && !projectsPageData) {
      return [];
    }

    if (!allProjects.length) return [];

    let data = allProjects.filter((project) => {
      return (
        project.id !== undefined &&
        project.id !== null &&
        typeof project.id === 'number' &&
        !isNaN(project.id)
      );
    });

    const normalizedSearch = searchQuery.trim().toLowerCase();
    if (normalizedSearch) {
      data = data.filter((project) => {
        const title = typeof project.title === 'string' ? project.title.toLowerCase() : '';
        return title.includes(normalizedSearch) || String(project.id).includes(normalizedSearch);
      });
    }

    const statusFilterValue = internalStatusFilter;

    if (statusFilterValue && statusFilterValue !== 'all') {
      data = data.filter((project) => {
        // Get status from custom_status or status field
        const projectStatus = getCustomStatusLabel(project.custom_status) ?? project.status ?? '';
        return projectStatus.toLowerCase() === statusFilterValue.toLowerCase();
      });
    }

    return data;
  }, [allProjects, internalStatusFilter, loading, projectsPageData, searchQuery]);

  // Handle Load More
  const handleLoadMore = async () => {
    if (hasNextPage && !isFetchingNextPage) {
      try {
        await fetchNextPage();
      } catch (error) {
        console.error('[ClientProjectsDataGrid] Load More error:', error);
      }
    }
  };

  // Get total count from first page
  const totalCount = useMemo(() => {
    if (!projectsPageData || !('pages' in projectsPageData)) return undefined;
    const pages = (projectsPageData as { pages: IClientProjectsPageResponse[] }).pages;
    if (pages.length > 0) {
      const apiTotalCount = pages[0].total_count;
      const loadedCount = allProjects.length;

      if (apiTotalCount !== undefined && apiTotalCount >= loadedCount) {
        return apiTotalCount;
      }

      return undefined;
    }
    return undefined;
  }, [projectsPageData, allProjects.length]);

  // Columns for NewDataGrid
  const columns = useMemo<ColumnDef<IClientProjectData>[]>(
    () => [
      {
        id: 'projectId',
        header: 'ID',
        enableSorting: true,
        accessorFn: (row) => {
          if (
            row.id === undefined ||
            row.id === null ||
            typeof row.id !== 'number' ||
            isNaN(row.id)
          ) {
            return '';
          }
          return String(row.id);
        },
        meta: {
          cell: {
            variant: 'id',
            href: (row: IClientProjectData) => {
              const id = getNumberId(row.id);
              return id ? `/client-projects/${id}` : '#';
            },
            asLink: 'next',
          },
          size: 80,
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        accessorFn: (row) => {
          // Use custom_status if available, otherwise use status
          return getCustomStatusLabel(row.custom_status) ?? row.status;
        },
        meta: {
          cell: {
            variant: 'status',
            entityType: 'client-project',
          },
          size: 120,
        },
      },
      {
        accessorKey: 'title',
        header: 'Project',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'project',
            href: (row: IClientProjectData) => {
              const id = getNumberId(row.id);
              return id ? `/client-projects/${id}` : '#';
            },
            asLink: 'next',
          },
          size: '1fr',
        },
      },
      {
        id: 'filesCount',
        header: 'Files',
        enableSorting: true,
        accessorFn: (row) => getFilesAndWords(row).fileCount,
        meta: {
          header: {
            title: 'Files',
            canSort: true,
          },
          cell: {
            variant: 'filesCount',
            showIcon: true,
          },
          size: 100,
        },
      },
      {
        id: 'wordsCount',
        header: 'Words',
        enableSorting: true,
        accessorFn: (row) => getFilesAndWords(row).wordCount,
        meta: {
          header: {
            title: 'Words',
            canSort: true,
          },
          cell: {
            variant: 'wordsCount',
            showIcon: true,
          },
          size: 120,
        },
      },
      {
        accessorKey: 'updated_at',
        header: 'Last Updated',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'datetime',
            relative: true,
          },
          size: 'auto',
        },
      },
      {
        accessorKey: 'target_date',
        header: 'Target Date',
        enableSorting: true,
        accessorFn: (row) => {
          return row.target_date;
        },
        meta: {
          cell: {
            variant: 'targetDate',
          },
          size: 'auto',
        },
      },
      {
        id: 'languages',
        header: 'Languages',
        enableSorting: false,
        accessorFn: (row) => {
          return row.target_languages || [];
        },
        meta: {
          cell: {
            variant: 'languages',
            maxVisible: 2,
            chipSize: 'xsmall',
          },
          size: 180,
        },
      },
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
            render: (_value: unknown, row: IClientProjectData) => {
              const id = getNumberId(row.id);
              if (!id) {
                return null;
              }
              return (
                <Button
                  variant='ghost'
                  color='default'
                  size='medium'
                  isIconOnly
                  href={`/client-projects/${id}`}
                  asLink='next'
                  aria-label={`Open project ${id}`}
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
    ],
    [],
  );

  // For Load More, we pass filtered data to the table
  const dataToDisplay = useMemo(() => {
    return filteredData;
  }, [filteredData]);

  // IMPORTANT:
  // In custom(cards) view, `NewDataGrid` replaces the whole view with `customLoadingContent`
  // when `loading && showSkeletonOnLoading`. During "load more" we must NOT do that, otherwise
  // already loaded cards will flash back to skeletons.
  const hasAnyLoadedData = allProjects.length > 0;
  const gridLoading =
    view === 'custom'
      ? Boolean(externalLoading) || (loading && !hasAnyLoadedData)
      : Boolean(externalLoading) || loading || (isFetching && !isFetchingNextPage);

  return (
    <NewDataGrid<IClientProjectData, unknown>
      view={view}
      data={dataToDisplay}
      columns={columns}
      preferences={{ key: 'client-projects-table' }}
      loading={gridLoading}
      // In custom view we want skeletons only for the initial empty state. `gridLoading` enforces that.
      showSkeletonOnLoading={true}
      customLoadingContent={customLoadingContent}
      enableSorting={true}
      enableFiltering={true}
      enablePagination={true}
      enableColumnVisibility={enableColumnVisibility ?? true}
      enableRowSelection={false}
      paginationType='load-more'
      pageSizeOptions={[10, 25, 50, 100]}
      pagination={{
        pageSize,
        totalCount,
        loadedCount: allProjects.length,
        hasNextPage: hasNextPage ?? false,
        isFetchingNextPage: isFetchingNextPage ?? false,
        onLoadMore: () => {
          void handleLoadMore();
        },
        autoLoad,
        onAutoLoadChange: handleAutoLoadChange,
        pageSizeOptions: [10, 25, 50, 100],
        onPageSizeChange: handlePageSizeChange,
      }}
      renderItem={renderItem}
      itemsContainerStyle={itemsContainerStyle}
      getRowId={(row) => {
        if (
          row.id !== undefined &&
          row.id !== null &&
          typeof row.id === 'number' &&
          !isNaN(row.id)
        ) {
          return String(row.id);
        }
        return `invalid-${Math.random()}`;
      }}
      searchPlaceholder='Search projects...'
      emptyMessage='No projects found'
      scrollMode={scrollMode ?? (view === 'table' ? 'table' : 'container')}
      stickyHeader={stickyHeader ?? view === 'table'}
    />
  );
}
