'use client';

import { IconArrowRight } from '@tabler/icons-react';
import type { ColumnDef } from '@tanstack/react-table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { type IProjectRequest } from '@/app/review-bids/_types';
import { getFileCount, getTotalPrice, getTotalWordCount } from '@/app/review-bids/_utils';
import { Button } from '@/components/ui';
import { ActionButtonCellSkeleton } from '@/components/ui/DataCell/DataCell';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import {
  getProjectRequestsPageFn,
  type IProjectRequestsPageResponse,
} from '@/services/queriesFn/clientBidsFn';
import { useApiInfiniteQuery } from '@/utils/reactQueryUtils';

interface BidsDataGridProps {
  searchQuery: string;
  statusFilter: string;
  onRowClick?: (bidId: number) => void; // Click handler for entire row
  organizationId?: number;
  loading?: boolean;
  onDataChange?: (data: IProjectRequest[]) => void;
  onTotalCountChange?: (totalCount: number | undefined) => void;
}

const LOAD_MORE_PAGE_SIZE_STORAGE_KEY = 'bids-table-load-more-page-size';
const LOAD_MORE_AUTO_LOAD_STORAGE_KEY = 'bids-table-load-more-auto-load';
const DEFAULT_PAGE_SIZE = 10;

function getNumberId(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

export function BidsDataGrid({
  searchQuery,
  statusFilter,
  onRowClick: _onRowClick,
  organizationId,
  loading: externalLoading,
  onDataChange,
  onTotalCountChange,
}: BidsDataGridProps) {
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
  // Note: Filters (searchQuery, statusFilter) are NOT in queryKey because filtering is done on client side
  // This allows us to load all data once and filter it client-side
  const {
    data: projectRequestsData,
    isLoading: loading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error: _queryError,
    isFetching,
  } = useApiInfiniteQuery<IProjectRequestsPageResponse, Error, number>({
    queryKey: ['project-requests-table', organizationId, pageSize],
    queryFn: ({ pageParam = 1 }) => {
      if (!organizationId) {
        throw new Error('Organization ID is required');
      }
      return getProjectRequestsPageFn({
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
    staleTime: 1000 * 60 * 5, // 5 minutes - override global staleTime for this query
    refetchOnMount: true, // Always refetch on mount to ensure fresh data
    refetchOnWindowFocus: false, // Don't refetch on window focus (already disabled globally)
  });

  // Flatten all pages into a single array - same logic as in review-bids/page.tsx
  // Filter out invalid records (without valid id) to prevent rendering issues
  // IMPORTANT: Only process data when it's actually available and not being fetched
  // This prevents race conditions when data is being loaded asynchronously
  const allProjectRequests = useMemo((): IProjectRequest[] => {
    // Don't process data if it's still loading or fetching for the first time
    // This prevents showing stale or incomplete data during page refresh
    if (loading && !projectRequestsData) {
      return [];
    }

    if (!projectRequestsData || !('pages' in projectRequestsData)) return [];

    const pages = (projectRequestsData as { pages: IProjectRequestsPageResponse[] }).pages;

    // Safety check: ensure pages array is valid
    if (!Array.isArray(pages) || pages.length === 0) {
      return [];
    }

    const allRequests = pages.flatMap((page: IProjectRequestsPageResponse) => {
      // Safety check: ensure page has project_requests array
      if (!page || !page.project_requests || !Array.isArray(page.project_requests)) {
        return [];
      }
      return page.project_requests;
    });

    // Filter out records without valid id to prevent race conditions and rendering issues
    // Also filter out any records that might be incomplete (missing critical fields)
    return allRequests.filter((request) => {
      // Ensure request is a valid object
      if (!request || typeof request !== 'object') {
        return false;
      }

      // Ensure id exists and is a valid number
      const hasValidId =
        request.id !== undefined &&
        request.id !== null &&
        typeof request.id === 'number' &&
        !isNaN(request.id) &&
        request.id > 0;

      if (!hasValidId) {
        return false;
      }

      // Additional safety: ensure request has at least some basic structure
      // This prevents showing completely malformed data
      return true;
    });
  }, [projectRequestsData, loading]);

  // Notify parent component about data changes for statistics calculation
  useEffect(() => {
    if (onDataChange) {
      onDataChange(allProjectRequests);
    }
  }, [allProjectRequests, onDataChange]);

  // Sync internal status filter with external prop
  useEffect(() => {
    if (statusFilter !== undefined && statusFilter !== internalStatusFilter) {
      setInternalStatusFilter(statusFilter);
    }
  }, [statusFilter, internalStatusFilter]);

  // Filter data on client side (since API doesn't support server-side filtering yet)
  // This filtering is applied to the displayed data, but all loaded data is kept for Load More
  // IMPORTANT: Only return filtered data when we're not actively fetching to prevent showing stale data
  const filteredData = useMemo(() => {
    // Don't return data if we're still loading initial data
    // This prevents showing stale cached data during page refresh
    if (loading && !projectRequestsData) {
      return [];
    }

    if (!allProjectRequests.length) return [];

    // Additional safety check: filter out any records without valid id
    // This prevents race conditions when data is being loaded asynchronously
    let data = allProjectRequests.filter((request) => {
      return (
        request.id !== undefined &&
        request.id !== null &&
        typeof request.id === 'number' &&
        !isNaN(request.id)
      );
    });

    // Apply search filter from prop (kept for backward compatibility)
    const normalizedSearch = searchQuery.trim().toLowerCase();
    if (normalizedSearch) {
      data = data.filter((row) => {
        const subject = typeof row.subject === 'string' ? row.subject.toLowerCase() : '';
        return subject.includes(normalizedSearch) || String(row.id).includes(normalizedSearch);
      });
    }

    const statusFilterValue = internalStatusFilter;

    if (statusFilterValue && statusFilterValue !== 'all') {
      data = data.filter(
        (row) =>
          (row.custom_status || row.status)?.toLowerCase() === statusFilterValue.toLowerCase(),
      );
    }

    return data;
  }, [allProjectRequests, internalStatusFilter, loading, projectRequestsData, searchQuery]);

  // Handle Load More - same logic as in review-bids/page.tsx
  const handleLoadMore = async () => {
    if (hasNextPage && !isFetchingNextPage) {
      console.log('[BidsDataGrid] Load More - before fetchNextPage', {
        hasNextPage,
        isFetchingNextPage,
        currentLoaded: allProjectRequests.length,
        pagesCount:
          projectRequestsData && 'pages' in projectRequestsData
            ? (projectRequestsData as { pages: IProjectRequestsPageResponse[] }).pages.length
            : 0,
      });
      try {
        await fetchNextPage();
        console.log('[BidsDataGrid] Load More - after fetchNextPage', {
          newLoaded: allProjectRequests.length,
          newPagesCount:
            projectRequestsData && 'pages' in projectRequestsData
              ? (projectRequestsData as { pages: IProjectRequestsPageResponse[] }).pages.length
              : 0,
        });
      } catch (error) {
        console.error('[BidsDataGrid] Load More error:', error);
      }
    }
  };

  // Get total count from first page
  // API often returns incorrect total_count, so we ignore it if it's less than loaded count
  // This allows the component to work without relying on backend total_count
  const totalCount = useMemo(() => {
    if (!projectRequestsData || !('pages' in projectRequestsData)) return undefined;
    const pages = (projectRequestsData as { pages: IProjectRequestsPageResponse[] }).pages;
    if (pages.length > 0) {
      const apiTotalCount = pages[0].total_count;
      const loadedCount = allProjectRequests.length;

      // Only use total_count if it's greater than or equal to loaded count
      // This handles cases where API returns incorrect total_count (e.g., 10 when 30 are loaded)
      if (apiTotalCount !== undefined && apiTotalCount >= loadedCount) {
        return apiTotalCount;
      }

      // If total_count is incorrect or undefined, return undefined
      // Component will show "Showing X results" instead of "Showing X of Y"
      return undefined;
    }
    return undefined;
  }, [projectRequestsData, allProjectRequests.length]);

  // Notify parent component about total count changes
  useEffect(() => {
    if (onTotalCountChange) {
      onTotalCountChange(totalCount);
    }
  }, [totalCount, onTotalCountChange]);

  // Columns for NewDataGrid (with meta for automatic rendering)
  const columns = useMemo<ColumnDef<IProjectRequest>[]>(
    () => [
      {
        id: 'bidId',
        header: 'Bid ID',
        enableSorting: true,
        accessorFn: (row) => {
          // Safely handle id - check if it's a valid number before formatting
          if (
            row.id === undefined ||
            row.id === null ||
            typeof row.id !== 'number' ||
            isNaN(row.id)
          ) {
            // Return empty string for invalid ids instead of "000" to prevent confusion
            return '';
          }
          return String(row.id).padStart(3, '0');
        },
        meta: {
          cell: {
            variant: 'id',
            href: (row: IProjectRequest) => {
              const id = getNumberId(row.id);
              return id ? `/review-bids/${id}` : '#';
            },
            asLink: 'next',
          },
          size: 100,
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        accessorFn: (row) => {
          // Use custom_status if available, otherwise use status
          return row.custom_status || row.status;
        },
        meta: {
          cell: {
            variant: 'status',
            entityType: 'bid',
          },
          size: 'auto',
        },
      },
      {
        accessorKey: 'subject',
        header: 'Project',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'project',
            href: (row: IProjectRequest) => {
              const id = getNumberId(row.id);
              return id ? `/review-bids/${id}` : '#';
            },
            asLink: 'next',
          },
          size: '1fr',
        },
      },
      {
        id: 'languages',
        header: 'Languages',
        enableSorting: false,
        accessorFn: (row) => {
          return row.parameters?.target_languages || [];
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
        id: 'filesCount',
        header: 'Files',
        enableSorting: true,
        accessorFn: (row) => getFileCount(row),
        meta: {
          header: {
            title: 'Files',
            canSort: true,
            canHide: true,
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
        accessorFn: (row) => getTotalWordCount(row),
        meta: {
          header: {
            title: 'Words',
            canSort: true,
            canHide: true,
          },
          cell: {
            variant: 'wordsCount',
            showIcon: true,
          },
          size: 120,
        },
      },
      {
        id: 'totalPrice',
        header: 'Total Price',
        enableSorting: true,
        accessorFn: (row) => {
          return getTotalPrice(row);
        },
        sortingFn: (rowA, rowB, columnId) => {
          // Extract numeric value from price string for sorting
          const getNumericValue = (priceStr: string | null | undefined): number => {
            if (!priceStr || priceStr === '-') {
              // Missing values should be treated as negative (below 0, even below those with 0)
              // Using -0.0001 to ensure they sort below 0 but we can still distinguish them
              return -0.0001;
            }
            // Remove $ and commas, then parse as float
            const numericStr = priceStr.replace(/[$,]/g, '');
            const num = parseFloat(numericStr);
            // If parsing fails, treat as missing value
            return isNaN(num) ? -0.0001 : num;
          };

          const priceA = getNumericValue(rowA.getValue(columnId));
          const priceB = getNumericValue(rowB.getValue(columnId));

          // Sort: missing values (-0.0001) come first (lowest), then 0, then positive numbers
          // Standard numeric comparison
          if (priceA < priceB) return -1;
          if (priceA > priceB) return 1;
          return 0;
        },
        meta: {
          header: {
            title: 'Total Price',
            textAlign: 'right',
            contentAlign: 'right',
          },
          cell: {
            variant: 'price',
            contentAlign: 'right',
            showIcon: false,
          },
          size: 'auto',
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
            showOnHover: true,
            render: (_value: unknown, row: IProjectRequest) => {
              // Only render button if id is valid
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
                  href={`/review-bids/${id}`}
                  asLink='next'
                  aria-label={`Open bid ${id}`}
                >
                  <IconArrowRight />
                </Button>
              );
            },
            skeleton: ActionButtonCellSkeleton,
            skeletonProps: { size: 'xsmall' }, // Props for skeleton component
          },
        },
      },
    ],
    [],
  );

  // For Load More, we pass filtered data to the table
  // Filtering is done client-side (statusFilter prop)
  // IMPORTANT: Pass data even when loading to allow skeleton display
  // NewDataGrid will handle showing skeletons when loading=true
  const dataToDisplay = useMemo(() => {
    return filteredData;
  }, [filteredData]);

  return (
    <NewDataGrid<IProjectRequest, unknown>
      data={dataToDisplay}
      columns={columns}
      preferences={{ key: 'bids-table' }}
      loading={
        // Combine external loading with internal loading states
        // Show skeleton during: external loading OR initial load OR background refetch (but not during load-more)
        Boolean(externalLoading) || loading || (isFetching && !isFetchingNextPage)
      }
      enableSorting={true}
      enableFiltering={true}
      enablePagination={true}
      enableColumnVisibility={true}
      enableRowSelection={false}
      paginationType='load-more'
      pageSizeOptions={[10, 25, 50, 100]}
      pagination={{
        pageSize,
        totalCount,
        loadedCount: allProjectRequests.length,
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
      getRowId={(row) => {
        // Safely handle row id - ensure it's valid before converting to string
        if (
          row.id !== undefined &&
          row.id !== null &&
          typeof row.id === 'number' &&
          !isNaN(row.id)
        ) {
          return String(row.id);
        }
        // Fallback to a unique identifier if id is invalid (shouldn't happen due to filtering, but safety first)
        return `invalid-${Math.random()}`;
      }}
      searchPlaceholder='Search bids...'
      emptyMessage='No bids found'
      scrollMode='table'
      stickyHeader={true}
    />
  );
}
