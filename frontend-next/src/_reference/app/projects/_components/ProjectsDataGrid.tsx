'use client';

import { IconArrowRight } from '@tabler/icons-react';
import type { ColumnDef } from '@tanstack/react-table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui';
import { ActionButtonCellSkeleton } from '@/components/ui/DataCell/DataCell';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import { getProjectsPageFn, type IProjectsPageResponse } from '@/services/queriesFn/projectsFn';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import type { Project } from '@/types/AppData';
import { useApiInfiniteQuery } from '@/utils/reactQueryUtils';
import { calculateTotalWordCount } from '@/utils/wordCountUtils';

interface ProjectsDataGridProps {
  searchQuery: string;
  statusFilter: string;
  priorityFilter: string;
  onRowClick?: (projectId: string) => void;
  organizationId?: number;
  loading?: boolean;
  onDataChange?: (data: Project[]) => void;
  onLoadingChange?: (loading: boolean) => void;
  /**
   * Optional override for the data displayed in the grid (e.g., filtered by charts).
   * Load-more still fetches pages, but the rendered dataset can be restricted by the parent.
   */
  projectsOverride?: Project[];
  /**
   * Forward NewDataGrid view options to support cards/dashboard rendering using the same data-engine.
   */
  view?: 'table' | 'custom';
  renderItem?: Parameters<typeof NewDataGrid<Project, unknown>>[0]['renderItem'];
  itemsContainerClassName?: Parameters<
    typeof NewDataGrid<Project, unknown>
  >[0]['itemsContainerClassName'];
  itemsContainerStyle?: Parameters<typeof NewDataGrid<Project, unknown>>[0]['itemsContainerStyle'];
  customLoadingContent?: Parameters<
    typeof NewDataGrid<Project, unknown>
  >[0]['customLoadingContent'];
  sortingDropdown?: Parameters<typeof NewDataGrid<Project, unknown>>[0]['sortingDropdown'];
  enableColumnVisibility?: boolean;
  enableFiltering?: boolean;
}

const LOAD_MORE_PAGE_SIZE_STORAGE_KEY = 'projects-table-load-more-page-size';
const LOAD_MORE_AUTO_LOAD_STORAGE_KEY = 'projects-table-load-more-auto-load';
const DEFAULT_PAGE_SIZE = 25;

export function ProjectsDataGrid(props: ProjectsDataGridProps) {
  const {
    statusFilter,
    priorityFilter,
    organizationId,
    loading: externalLoading,
    onDataChange,
    onLoadingChange,
    projectsOverride,
    view = 'table',
    renderItem,
    itemsContainerClassName,
    itemsContainerStyle,
    customLoadingContent,
    sortingDropdown,
    enableColumnVisibility,
    enableFiltering,
  } = props;
  const currentOrganization = useAppSelector(selectCurrentOrganization);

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
  const [internalPriorityFilter, setInternalPriorityFilter] = useState<string>(
    priorityFilter || 'all',
  );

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
  // Note: Filters (searchQuery, statusFilter, priorityFilter) are NOT in queryKey because filtering is done on client side
  // This allows us to load all data once and filter it client-side
  const {
    data: projectsPageData,
    isLoading: loading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isFetching,
  } = useApiInfiniteQuery<IProjectsPageResponse, Error, number>({
    queryKey: ['projects-table', organizationId || currentOrganization?.id, pageSize],
    queryFn: ({ pageParam = 1 }) => {
      const orgId = organizationId || currentOrganization?.id;
      if (!orgId) {
        throw new Error('Organization ID is required');
      }
      return getProjectsPageFn({
        pageParam: pageParam,
        organization_id: orgId.toString(),
        per_page: pageSize,
      });
    },
    enabled: !!(organizationId || currentOrganization?.id),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.nextPage;
      return nextPage !== undefined && nextPage !== null ? nextPage : undefined;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: true, // Always refetch on mount to ensure fresh data
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  // Flatten all pages into a single array
  // Filter out invalid records (without valid id) to prevent rendering issues
  const allProjects = useMemo((): Project[] => {
    // Don't process data if it's still loading or fetching for the first time
    if (loading && !projectsPageData) {
      return [];
    }

    if (!projectsPageData || !('pages' in projectsPageData)) return [];

    const pages = (projectsPageData as { pages: IProjectsPageResponse[] }).pages;

    // Safety check: ensure pages array is valid
    if (!Array.isArray(pages) || pages.length === 0) {
      return [];
    }

    const allProjectsData = pages.flatMap((page: IProjectsPageResponse) => {
      // Safety check: ensure page has projects array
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
        (typeof project.id === 'string' || typeof project.id === 'number') &&
        String(project.id).trim() !== '';

      return hasValidId;
    });
  }, [projectsPageData, loading]);

  // Notify parent component about data changes for statistics calculation
  useEffect(() => {
    if (onDataChange) {
      onDataChange(allProjects);
    }
  }, [allProjects, onDataChange]);

  // Notify parent component about loading state changes
  useEffect(() => {
    if (onLoadingChange) {
      const isLoading = Boolean(externalLoading) || loading || (isFetching && !isFetchingNextPage);
      onLoadingChange(isLoading);
    }
  }, [externalLoading, loading, isFetching, isFetchingNextPage, onLoadingChange]);

  // Sync internal filters with external props
  useEffect(() => {
    if (statusFilter !== undefined && statusFilter !== internalStatusFilter) {
      setInternalStatusFilter(statusFilter);
    }
  }, [statusFilter, internalStatusFilter]);

  useEffect(() => {
    if (priorityFilter !== undefined && priorityFilter !== internalPriorityFilter) {
      setInternalPriorityFilter(priorityFilter);
    }
  }, [priorityFilter, internalPriorityFilter]);

  // Filter data on client side
  const filteredData = useMemo(() => {
    // Don't return data if we're still loading initial data
    if (loading && !projectsPageData) {
      return [];
    }

    if (!allProjects.length) return [];

    let data = allProjects.filter((project) => {
      return (
        project.id !== undefined &&
        project.id !== null &&
        (typeof project.id === 'string' || typeof project.id === 'number')
      );
    });

    // Apply search filter (handled by NewDataGrid's globalFilter, but we can also filter here for consistency)
    // Note: NewDataGrid handles search via globalFilter, so this is mainly for backward compatibility

    // Apply status filter from filters array
    const statusFilterValue = internalStatusFilter;

    if (statusFilterValue && statusFilterValue !== 'all') {
      data = data.filter((project) => {
        const projectStatusLabel =
          project.statusLabel || project.customStatus?.label || project.status || '';
        return projectStatusLabel.toLowerCase() === statusFilterValue.toLowerCase();
      });
    }

    // Apply priority filter from filters array
    const priorityFilterValue = internalPriorityFilter;

    if (priorityFilterValue && priorityFilterValue !== 'all') {
      data = data.filter((project) => {
        const projectPriority = (project.priority || 'normal').toLowerCase();
        return projectPriority === priorityFilterValue.toLowerCase();
      });
    }

    return data;
  }, [allProjects, internalStatusFilter, internalPriorityFilter, loading, projectsPageData]);

  // Handle Load More
  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage().catch((error) => {
        console.error('[ProjectsDataGrid] Load More error:', error);
      });
    }
  };

  // Get total count from first page
  const totalCount = useMemo(() => {
    if (!projectsPageData || !('pages' in projectsPageData)) return undefined;
    const pages = (projectsPageData as { pages: IProjectsPageResponse[] }).pages;
    if (pages.length > 0) {
      const apiTotalCount = pages[0].total_count;
      const loadedCount = allProjects.length;

      // Only use total_count if it's greater than or equal to loaded count
      if (apiTotalCount !== undefined && apiTotalCount >= loadedCount) {
        return apiTotalCount;
      }

      return undefined;
    }
    return undefined;
  }, [projectsPageData, allProjects.length]);

  // Columns for NewDataGrid
  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        id: 'projectId',
        header: 'Project ID',
        enableSorting: false,
        accessorFn: (row) => row.id,
        meta: {
          filter: {
            type: 'number',
            filterable: true,
            accessor: (row: Project) => row.id,
          },
          cell: {
            variant: 'id',
          },
          size: 'auto',
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        accessorFn: (row) => {
          return row.statusLabel || row.customStatus?.label || row.status;
        },
        meta: {
          cell: {
            variant: 'status',
            entityType: 'project',
          },
          size: 150,
        },
      },
      {
        accessorKey: 'name',
        header: 'Project',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'project',
            underlinedLink: true,
            truncate: true,
            href: (row: Project) => {
              if (row.id !== undefined && row.id !== null) {
                return `/projects/${row.id}`;
              }
              return '#';
            },
            asLink: 'next',
          },
          size: '1fr',
        },
      },
      {
        accessorKey: 'priority',
        header: 'Priority',
        enableSorting: true,
        accessorFn: (row) => {
          return row.priority || 'normal';
        },
        meta: {
          // Hidden by default, but user can enable it via column visibility settings
          defaultHidden: true,
          cell: {
            variant: 'priority',
            size: 'medium',
          },
          size: 150,
        },
      },
      {
        id: 'filesCount',
        header: {
          title: 'Files',
          canSort: true,
        } as unknown as string,
        enableSorting: true,
        accessorFn: (row) => row.filesCount || 0,
        meta: {
          cell: {
            variant: 'filesCount',
            showIcon: true,
          },
          size: 100,
        },
      },
      {
        id: 'wordsCount',
        header: {
          title: 'Words',
          canSort: true,
        } as unknown as string,
        enableSorting: true,
        accessorFn: (row) => calculateTotalWordCount(row),
        meta: {
          cell: {
            variant: 'wordsCount',
            showIcon: true,
          },
          size: 120,
        },
      },
      {
        accessorKey: 'updatedAt',
        header: 'Modified',
        enableSorting: true,
        accessorFn: (row) => {
          return row.updatedAt || row.lastChange;
        },
        meta: {
          cell: {
            variant: 'datetime',
            relative: true,
          },
          size: 'auto',
        },
      },
      {
        accessorKey: 'targetDate',
        header: 'Target Date',
        enableSorting: true,
        accessorFn: (row) => {
          return row.targetDate;
        },
        meta: {
          cell: {
            variant: 'targetDate',
          },
          size: 190,
        },
      },
      {
        accessorKey: 'clientOrganization',
        header: 'Client Org.',
        enableSorting: true,
        accessorFn: (row) => {
          return typeof row.clientOrganization === 'string'
            ? row.clientOrganization
            : row.clientOrganization || null;
        },
        meta: {
          cell: {
            variant: 'organization',
          },
          size: 'auto',
        },
      },
      {
        accessorKey: 'startDate',
        header: 'Start Date',
        enableSorting: true,
        accessorFn: (row) => {
          return row.startDate || row.createdAt;
        },
        meta: {
          cell: {
            variant: 'datetime',
            relative: true,
          },
          size: 200,
        },
      },
      {
        id: 'languages',
        header: 'Languages',
        enableSorting: false,
        accessorFn: (row) => {
          return row.translate || [];
        },
        meta: {
          cell: {
            variant: 'languages',
            maxVisible: 3,
            chipSize: 'xsmall',
          },
          size: 230,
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
          // minSize: 120,
          enableResizing: false,
          align: 'center',
          header: {
            hideHeader: true,
          },
          cell: {
            variant: 'custom',
            render: (_value: unknown, row: Project) => {
              if (row.id === undefined || row.id === null) {
                return null;
              }
              return (
                <Button
                  variant='ghost'
                  color='default'
                  size='medium'
                  isIconOnly
                  href={`/projects/${row.id}`}
                  asLink='next'
                  aria-label={`Open project ${row.id}`}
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
    return projectsOverride ?? filteredData;
  }, [filteredData, projectsOverride]);

  return (
    <NewDataGrid<Project, unknown>
      view={view}
      renderItem={renderItem}
      itemsContainerClassName={itemsContainerClassName}
      itemsContainerStyle={itemsContainerStyle}
      customLoadingContent={customLoadingContent}
      sortingDropdown={sortingDropdown}
      data={dataToDisplay}
      columns={columns}
      preferences={{ key: 'projects-table' }}
      loading={
        // Combine external loading with internal loading states
        // Show skeleton during: external loading OR initial load OR background refetch (but not during load-more)
        Boolean(externalLoading) || loading || (isFetching && !isFetchingNextPage)
      }
      showSkeletonOnLoading={view === 'table' || Boolean(customLoadingContent)}
      enableSorting={true}
      enableFiltering={enableFiltering ?? true}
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
        onLoadMore: handleLoadMore,
        autoLoad,
        onAutoLoadChange: handleAutoLoadChange,
        pageSizeOptions: [10, 25, 50, 100],
        onPageSizeChange: handlePageSizeChange,
      }}
      // onRowClick={(row) => {
      //   if (row.id && onRowClick) {
      //     onRowClick(String(row.id));
      //   } else if (row.id) {
      //     router.push(`/projects/${row.id}`);
      //   }
      // }}
      getRowId={(row) => {
        if (row.id !== undefined && row.id !== null) {
          return String(row.id);
        }
        return `invalid-${Math.random()}`;
      }}
      searchPlaceholder='Search projects...'
      emptyMessage='No projects found'
      scrollMode={view === 'custom' ? 'container' : 'table'}
      stickyHeader={true}
    />
  );
}
