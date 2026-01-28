'use client';

import {
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type Table as TanStackTableType,
  type TableOptions,
  useReactTable,
} from '@tanstack/react-table';
import clsx from 'clsx';
import React from 'react';
import { TableHeader } from './TableHeader';
import { Pagination, ScrollArea } from '@/components/ui';

export type ResponsiveSize = 'small' | 'medium' | 'large';
export type ResponsiveVariant = 'surface' | 'ghost';

// Map size to Radix UI CSS class number
function mapSizeToRadixClass(size: ResponsiveSize): '1' | '2' | '3' {
  switch (size) {
    case 'small':
      return '1';
    case 'medium':
      return '2';
    case 'large':
      return '3';
  }
}

export interface TanstackTableProps<TData>
  extends Omit<TableOptions<TData>, 'getCoreRowModel' | 'onColumnFiltersChange'> {
  className?: string;
  style?: React.CSSProperties;
  gridColumns?: string;
  rowLeftContent?: (row: TData, rowIndex: number) => React.ReactNode;
  rowRightContent?: (row: TData, rowIndex: number) => React.ReactNode;
  enablePagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  showPageSizeSelector?: boolean;
  paginationClassName?: string;
  enableColumnFilters?: boolean;
  globalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  scrollType?: 'auto' | 'always' | 'scroll' | 'hover';
  size?: ResponsiveSize;
  variant?: ResponsiveVariant;
  externalFilter?: (row: TData) => boolean;
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
  table?: TanStackTableType<TData>;
  rowClickable?: boolean;
  onRowClick?: (row: TData) => void;
  enableColumnReorder?: boolean;
}

export function Table<TData>({
  className,
  style,
  gridColumns,
  rowLeftContent,
  rowRightContent,
  enablePagination = true,
  pageSize = 10,
  pageSizeOptions = [10, 20, 50, 100],
  showPageSizeSelector = true,
  paginationClassName,
  enableColumnFilters = false,
  globalFilter,
  onGlobalFilterChange,
  scrollType = 'auto',
  size = 'medium',
  variant = 'surface',
  externalFilter,
  columnFilters,
  onColumnFiltersChange,
  table: tableProp,
  rowClickable = false,
  onRowClick,
  ...tableOptions
}: TanstackTableProps<TData>) {
  const filteredData = React.useMemo(() => {
    if (externalFilter && tableOptions.data) {
      return tableOptions.data.filter(externalFilter);
    }
    return tableOptions.data;
  }, [tableOptions.data, externalFilter]);

  const internalTable = useReactTable({
    ...tableOptions,
    data: filteredData,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
    enableColumnFilters,
    ...(globalFilter !== undefined || columnFilters !== undefined
      ? {
          state: {
            ...tableOptions.state,
            ...(globalFilter !== undefined && { globalFilter }),
            ...(columnFilters !== undefined && { columnFilters }),
          },
        }
      : {}),
    ...(onGlobalFilterChange && {
      onGlobalFilterChange,
    }),
    ...(onColumnFiltersChange && {
      onColumnFiltersChange: (updater) => {
        const currentFilters = columnFilters || [];
        const newFilters = typeof updater === 'function' ? updater(currentFilters) : updater;
        onColumnFiltersChange(newFilters);
      },
    }),
    globalFilterFn: 'includesString',
    initialState: {
      pagination: {
        pageSize,
      },
      columnOrder: tableOptions.initialState?.columnOrder || [],
      columnPinning: tableOptions.initialState?.columnPinning || { left: [], right: [] },
      ...tableOptions.initialState,
    },
  });

  const table = tableProp || internalTable;

  const visibleColumns = table.getVisibleLeafColumns();
  const columnCount = visibleColumns.length;
  const hasLeftContent = !!rowLeftContent;
  const hasRightContent = !!rowRightContent;

  const computedGridColumns = React.useMemo(() => {
    if (gridColumns) {
      return gridColumns;
    }
    const columns: string[] = [];
    if (hasLeftContent) {
      columns.push('auto');
    }
    columns.push(...Array<string>(columnCount).fill('auto'));
    if (hasRightContent) {
      columns.push('auto');
    }
    return columns.join(' ');
  }, [gridColumns, columnCount, hasLeftContent, hasRightContent]);

  const tableStyle = {
    '--table-columns': computedGridColumns,
    ...style,
  } as React.CSSProperties;

  const radixSizeClass = mapSizeToRadixClass(size);

  const containerClassName = clsx(
    'rt-Table',
    `rt-r-size-${radixSizeClass}`,
    `rt-variant-${variant}`,
    'table-container',
    'tanstack-table',
    rowClickable && 'tanstack-table-clickable',
    'tanstack-table__wrapper',
    className,
  );

  const tableClassName = clsx('table', 'tanstack-table');

  const paginationState = table.getState().pagination;
  const pageCount = table.getPageCount();
  const currentPage = paginationState.pageIndex + 1;
  const totalRows = table.getRowCount();
  const pageStart = paginationState.pageIndex * paginationState.pageSize + 1;
  const pageEnd = Math.min(pageStart + paginationState.pageSize - 1, totalRows);

  return (
    <div className={containerClassName} style={tableStyle}>
      <ScrollArea type={scrollType} style={{ height: '100%' }} className='table-scroll'>
        <div className={tableClassName}>
          <TableHeader table={table} />
          <div className={clsx('rt-TableBody', 'table__body', 'tanstack-table__body')}>
            {table.getRowModel().rows.map((row, rowIndex) => {
              const rowData = row.original;
              return (
                <div
                  key={row.id}
                  className={clsx(
                    'rt-TableRow',
                    'table__row',
                    'tanstack-table__row',
                    rowClickable && 'tanstack-table__row_clickable',
                  )}
                  data-row-id={
                    (rowData as { id?: unknown }).id != null
                      ? String((rowData as { id?: unknown }).id)
                      : String(rowIndex)
                  }
                  onClick={(e) => {
                    if (onRowClick && rowClickable) {
                      const target = e.target as HTMLElement;
                      // Don't navigate if clicking on interactive elements
                      if (
                        target.closest('button') ||
                        target.closest('a') ||
                        target.closest('input') ||
                        target.closest('select') ||
                        target.closest('[role="button"]') ||
                        target.closest('[role="menu"]') ||
                        target.closest('[role="menuitem"]') ||
                        target.closest('[data-radix-popper-content-wrapper]')
                      ) {
                        return;
                      }
                      e.preventDefault();
                      e.stopPropagation();
                      onRowClick(rowData);
                    }
                  }}
                >
                  {hasLeftContent && (
                    <div
                      className={clsx(
                        'rt-TableCell',
                        'table__cell',
                        'tanstack-table__cell',
                        'tanstack-table__cell-left-content',
                      )}
                    >
                      {rowLeftContent ? rowLeftContent(rowData, rowIndex) : null}
                    </div>
                  )}
                  {row.getVisibleCells().map((cell) => (
                    <div
                      key={cell.id}
                      className={clsx('rt-TableCell', 'table__cell', 'tanstack-table__cell')}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </div>
                  ))}
                  {hasRightContent && (
                    <div
                      className={clsx(
                        'rt-TableCell',
                        'table__cell',
                        'tanstack-table__cell',
                        'tanstack-table__cell-right-content',
                      )}
                    >
                      {rowRightContent ? rowRightContent(rowData, rowIndex) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </ScrollArea>
      {enablePagination && pageCount > 1 && (
        <div className={clsx('tanstack-table__pagination-wrapper', paginationClassName)}>
          <div className='tanstack-table__pagination-info'>
            {showPageSizeSelector && (
              <div className='tanstack-table__page-size-selector'>
                <label htmlFor='page-size-select' className='tanstack-table__page-size-label'>
                  Show:
                </label>
                <select
                  id='page-size-select'
                  className='tanstack-table__page-size-select'
                  value={paginationState.pageSize}
                  onChange={(e) => {
                    table.setPageSize(Number(e.target.value));
                  }}
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className='tanstack-table__pagination-stats'>
              Showing {pageStart} to {pageEnd} of {totalRows} entries
            </div>
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={pageCount}
            onPageChange={(page) => table.setPageIndex(page - 1)}
            className='tanstack-table__pagination'
          />
        </div>
      )}
    </div>
  );
}
