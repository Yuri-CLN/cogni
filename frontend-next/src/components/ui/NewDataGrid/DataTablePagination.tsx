'use client';

import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from '@tabler/icons-react';
import type { Table } from '@tanstack/react-table';
import React from 'react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ListItem,
  Text,
} from '@/components/ui';

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
  showPageSizeSelector?: boolean;
  pageSizeOptions?: number[];
  totalCount?: number; // For server-side pagination
  manualPagination?: boolean;
  onPaginationChange?: (
    updater:
      | { pageIndex: number; pageSize: number }
      | ((prev: { pageIndex: number; pageSize: number }) => {
          pageIndex: number;
          pageSize: number;
        }),
  ) => void;
}

export function DataTablePagination<TData>({
  table,
  showPageSizeSelector = true,
  pageSizeOptions = [10, 20, 30, 40, 50],
  totalCount,
  manualPagination = false,
  onPaginationChange,
}: DataTablePaginationProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination;
  const pageCount = table.getPageCount();
  const selectedRowsCount = table.getFilteredSelectedRowModel().rows.length;
  // Use server-side total count for manual pagination, otherwise use client-side count
  const totalRowsCount =
    manualPagination && totalCount !== undefined
      ? totalCount
      : table.getFilteredRowModel().rows.length;

  // Handle pagination changes - use onPaginationChange for manual pagination
  const handlePageChange = (newPageIndex: number) => {
    if (manualPagination && onPaginationChange) {
      onPaginationChange({ pageIndex: newPageIndex, pageSize });
    } else {
      table.setPageIndex(newPageIndex);
    }
  };

  const handlePageSizeChange = (newPageSize: number) => {
    if (manualPagination && onPaginationChange) {
      onPaginationChange({ pageIndex: 0, pageSize: newPageSize });
    } else {
      table.setPageSize(newPageSize);
    }
  };

  const handleNextPage = () => {
    if (manualPagination && onPaginationChange) {
      onPaginationChange({ pageIndex: pageIndex + 1, pageSize });
    } else {
      table.nextPage();
    }
  };

  const handlePreviousPage = () => {
    if (manualPagination && onPaginationChange) {
      onPaginationChange({ pageIndex: pageIndex - 1, pageSize });
    } else {
      table.previousPage();
    }
  };

  return (
    <div className='data-table-pagination'>
      <div className='data-table-pagination__info'>
        <Text size='2xsmall' color='secondary'>
          {selectedRowsCount > 0 && (
            <>
              {selectedRowsCount} of {totalRowsCount} row(s) selected.
            </>
          )}
          {selectedRowsCount === 0 && (
            <>
              {totalRowsCount === 0 ? (
                'No results found'
              ) : (
                <>
                  Showing {Math.min(pageIndex * pageSize + 1, totalRowsCount)} to{' '}
                  {Math.min((pageIndex + 1) * pageSize, totalRowsCount)} of {totalRowsCount} results
                </>
              )}
            </>
          )}
        </Text>
      </div>

      <div className='data-table-pagination__controls'>
        {showPageSizeSelector && (
          <div className='data-table-pagination__page-size'>
            <Text size='2xsmall' style={{ marginRight: '0.5rem' }}>
              Rows per page
            </Text>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  variant='outlined'
                  size='small'
                  endIcon={<IconChevronDown size={14} />}
                  className='data-table-pagination__select'
                >
                  {pageSize}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                variant='soft'
                align='center'
                className='data-table-pagination__select-content'
              >
                {pageSizeOptions.map((size) => (
                  <DropdownMenuItem key={size} asChild>
                    <ListItem
                      primary={size.toString()}
                      onClick={() => handlePageSizeChange(size)}
                      selected={pageSize === size}
                    />
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        <div className='data-table-pagination__page-info'>
          <Text size='2xsmall'>
            Page {pageIndex + 1} of {Math.max(pageCount, 1)}
          </Text>
        </div>

        <div className='data-table-pagination__buttons'>
          <Button
            variant='outlined'
            size='small'
            onClick={() => handlePageChange(0)}
            disabled={!table.getCanPreviousPage()}
            isIconOnly
            className='data-table-pagination__button'
          >
            <IconChevronsLeft />
          </Button>

          <Button
            variant='outlined'
            size='small'
            onClick={handlePreviousPage}
            disabled={!table.getCanPreviousPage()}
            isIconOnly
            className='data-table-pagination__button'
          >
            <IconChevronLeft />
          </Button>

          <Button
            variant='outlined'
            size='small'
            onClick={handleNextPage}
            disabled={!table.getCanNextPage()}
            isIconOnly
            className='data-table-pagination__button'
          >
            <IconChevronRight />
          </Button>

          <Button
            variant='outlined'
            size='small'
            onClick={() => handlePageChange(pageCount - 1)}
            disabled={!table.getCanNextPage()}
            isIconOnly
            className='data-table-pagination__button'
          >
            <IconChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
