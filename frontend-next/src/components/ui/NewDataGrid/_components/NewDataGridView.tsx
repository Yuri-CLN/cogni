'use client';

import { IconChevronDown, IconFileSearch } from '@tabler/icons-react';
import type { Row as TanStackRow, Table as TanStackTable } from '@tanstack/react-table';
import type { VirtualItem, Virtualizer } from '@tanstack/react-virtual';
import clsx from 'clsx';
import React from 'react';
import { DataTableCellRenderer } from '../DataTableCellRenderer';
import { DataTableHeaderRenderer } from '../DataTableHeaderRenderer';
import { DataTablePagination } from '../DataTablePagination';
import { DataTableToolbar } from '../DataTableToolbar';
import type { DataTableColumnMeta, DataTableHeaderConfig, DataTableProps } from '../types';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  EmptyContent,
  Flex,
  ListItem,
  Loader,
  Spinner,
  Switch,
  Table,
  Text,
  VisuallyHidden,
} from '@/components/ui';

export function NewDataGridView<TData, TValue>(props: {
  table: TanStackTable<TData>;
  data: TData[];
  onResetToDefaults?: () => void;
  rows: TanStackRow<TData>[];
  rowVirtualizer: Virtualizer<HTMLElement, Element>;
  virtualItems: VirtualItem[];
  shouldVirtualize: boolean;
  tableContainerRef: React.RefObject<HTMLDivElement | null>;
  loadMoreRef: React.RefObject<HTMLTableRowElement | null>;
  loadMoreButtonRef: React.RefObject<HTMLButtonElement | null>;
  originalColumnsMap: Map<string, DataTableProps<TData, TValue>['columns'][0]>;
  gridColumns: string;
  tableClasses: string;
  tableCustomProperties: Record<string, string>;
  finalNoScrollArea: boolean;
  size: 'small' | 'medium' | 'large';
  // View mode
  view: NonNullable<DataTableProps<TData, TValue>['view']>;
  renderItem?: DataTableProps<TData, TValue>['renderItem'];
  itemsContainerClassName?: DataTableProps<TData, TValue>['itemsContainerClassName'];
  itemsContainerStyle?: DataTableProps<TData, TValue>['itemsContainerStyle'];
  customLoadingContent?: DataTableProps<TData, TValue>['customLoadingContent'];
  // Layout
  isContainerScroll: boolean;
  shouldShowDividers: boolean;
  mainContainerStyle: React.CSSProperties;
  tableContainerStyle: React.CSSProperties;
  stickyHeader: boolean;
  // State
  pinnedColumns: Record<string, 'left' | 'right'>;
  onPinChange: (columnId: string, pinned: 'left' | 'right' | null) => void;
  globalFilterState: string;
  setGlobalFilterState: (value: string) => void;
  hasActiveRuleFiltering: boolean;
  // Props
  loading: boolean;
  showSkeletonOnLoading: boolean;
  emptyMessage: string;
  emptyIcon: React.ReactNode;
  customEmptyContent?: React.ReactNode;
  className?: string;
  enableFiltering: boolean;
  enableColumnVisibility: boolean;
  enablePagination: boolean;
  paginationType: 'standard' | 'load-more';
  searchPlaceholder: string;
  pageSizeOptions: number[];
  manualPagination: boolean;
  withDividers?: boolean;
  beforeSlot?: React.ReactNode;
  afterSlot?: React.ReactNode;
  toolbarLeftSlot?: React.ReactNode;
  toolbarCenterSlot?: React.ReactNode;
  toolbarRightSlot?: React.ReactNode;
  toolbarBottomSlot?: React.ReactNode;
  sortingDropdown?: DataTableProps<TData, TValue>['sortingDropdown'];
  pagination?: DataTableProps<TData, TValue>['pagination'];
  enableRowClick: boolean;
  onRowClick?: (row: TData) => void;
  getRowClassName?: (row: TData, rowIndex: number) => string;
}) {
  const {
    table,
    data,
    onResetToDefaults,
    rows,
    rowVirtualizer,
    virtualItems,
    shouldVirtualize,
    tableContainerRef,
    loadMoreRef,
    loadMoreButtonRef,
    originalColumnsMap,
    gridColumns,
    tableClasses,
    tableCustomProperties,
    finalNoScrollArea,
    size,
    view,
    renderItem,
    itemsContainerClassName,
    itemsContainerStyle,
    customLoadingContent,
    isContainerScroll,
    shouldShowDividers,
    mainContainerStyle,
    tableContainerStyle,
    stickyHeader,
    pinnedColumns,
    onPinChange,
    globalFilterState,
    setGlobalFilterState,
    hasActiveRuleFiltering,
    loading,
    showSkeletonOnLoading,
    emptyMessage,
    emptyIcon,
    customEmptyContent,
    className: _className,
    enableFiltering,
    enableColumnVisibility,
    enablePagination,
    paginationType,
    searchPlaceholder,
    pageSizeOptions,
    manualPagination,
    withDividers,
    beforeSlot,
    afterSlot,
    toolbarLeftSlot,
    toolbarCenterSlot,
    toolbarRightSlot,
    toolbarBottomSlot,
    sortingDropdown,
    pagination,
    enableRowClick,
    onRowClick,
    getRowClassName,
  } = props;

  const isRowClickEnabled = Boolean(enableRowClick && onRowClick);

  const isResizing = Boolean(table.getState().columnSizingInfo.isResizingColumn);
  const rowItems = shouldVirtualize ? virtualItems : rows.map((_, index) => ({ index }));
  const isCustomView = view === 'custom';

  const hasActiveSearch = globalFilterState.trim().length > 0;
  const hasActiveColumnFilters = table.getState().columnFilters.length > 0;
  const hasAnyActiveFilters = hasActiveSearch || hasActiveColumnFilters || hasActiveRuleFiltering;
  // "No results": data exists but filters resulted in no rows
  const isFilteredEmpty = !loading && hasAnyActiveFilters && data.length > 0 && rows.length === 0;

  // Only show loading fallback if skeleton is disabled
  if (loading && !showSkeletonOnLoading) {
    return (
      <EmptyContent
        variant='outlined'
        withIconBox
        size='small'
        title='Loading table data...'
        description='Please wait while the table data is loaded.'
        icon={<Loader size='md' />}
      />
    );
  }

  return (
    <Flex
      gap='4'
      direction='column'
      className={clsx('data-table', {
        'data-table--container-scroll': isContainerScroll,
        'data-table--table-scroll': !isContainerScroll,
      })}
      style={mainContainerStyle}
    >
      {(beforeSlot ||
        enableFiltering ||
        enableColumnVisibility ||
        toolbarLeftSlot ||
        toolbarCenterSlot ||
        toolbarRightSlot ||
        toolbarBottomSlot) && (
        <Flex
          gap='2'
          direction='column'
          className={clsx('data-table__sticked-header', {
            'data-table__sticked-divider--header': shouldShowDividers,
          })}
          style={{ flexShrink: 0 }}
        >
          {beforeSlot}
          {(enableFiltering ||
            enableColumnVisibility ||
            toolbarLeftSlot ||
            toolbarCenterSlot ||
            toolbarRightSlot ||
            toolbarBottomSlot) && (
            <DataTableToolbar
              table={table}
              globalFilter={globalFilterState}
              onGlobalFilterChange={setGlobalFilterState}
              searchPlaceholder={searchPlaceholder}
              leftSlot={toolbarLeftSlot}
              centerSlot={toolbarCenterSlot}
              rightSlot={toolbarRightSlot}
              bottomSlot={toolbarBottomSlot}
              sortingDropdown={sortingDropdown}
              enableColumnVisibility={enableColumnVisibility}
              pinnedColumns={pinnedColumns}
              onPinChange={onPinChange}
              onResetToDefaults={onResetToDefaults}
              showLoadMoreSettings={
                paginationType === 'load-more' && !!pagination?.onAutoLoadChange
              }
              autoLoad={pagination?.autoLoad ?? false}
              onAutoLoadChange={pagination?.onAutoLoadChange}
              isFetchingNextPage={pagination?.isFetchingNextPage ?? false}
            />
          )}
        </Flex>
      )}

      <Flex
        direction='column'
        className='data-table__table-container'
        flexGrow='1'
        ref={tableContainerRef}
        style={tableContainerStyle}
      >
        {isCustomView ? (
          <>
            {(loading && showSkeletonOnLoading && customLoadingContent) || rows.length > 0 ? (
              loading && showSkeletonOnLoading && customLoadingContent ? (
                customLoadingContent
              ) : (
                <>
                  {!renderItem ? (
                    <EmptyContent
                      className='data-table-empty'
                      size='medium'
                      icon={<IconFileSearch />}
                      title='Configuration error'
                      description='Custom view requires renderItem prop.'
                    />
                  ) : (
                    <div
                      className={clsx('data-table__items', itemsContainerClassName)}
                      style={itemsContainerStyle}
                    >
                      {rows.map((row, rowIndex) => (
                        <React.Fragment key={row.id}>
                          {renderItem({ row: row.original, rowIndex, tableRow: row })}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </>
              )
            ) : (
              !loading && (
                <div className='data-table-empty'>
                  {isFilteredEmpty ? (
                    <EmptyContent
                      className='data-table-empty'
                      size='medium'
                      icon={<IconFileSearch />}
                      title='No results found'
                      description='No items match your current search/filters. Try adjusting them.'
                    >
                      <Flex gap='2' wrap='wrap' justify='center'>
                        {globalFilterState.trim().length > 0 && (
                          <Button
                            variant='outlined'
                            color='secondary'
                            onClick={() => setGlobalFilterState('')}
                          >
                            Clear search
                          </Button>
                        )}
                        {enablePagination &&
                          paginationType === 'load-more' &&
                          pagination?.hasNextPage &&
                          pagination?.onLoadMore && (
                            <Button
                              variant='surface'
                              color='primary'
                              onClick={pagination.onLoadMore}
                              disabled={!pagination.hasNextPage || pagination.isFetchingNextPage}
                              startIcon={
                                pagination.isFetchingNextPage ? <Spinner size='1' /> : undefined
                              }
                            >
                              {pagination.isFetchingNextPage
                                ? 'Loading...'
                                : hasAnyActiveFilters
                                  ? `Load ${pagination.pageSize} more to search`
                                  : `Load ${pagination.pageSize} more`}
                            </Button>
                          )}
                      </Flex>
                    </EmptyContent>
                  ) : (
                    customEmptyContent || (
                      <EmptyContent
                        className='data-table-empty'
                        size='medium'
                        icon={emptyIcon}
                        description={emptyMessage}
                      />
                    )
                  )}
                </div>
              )
            )}

            {enablePagination &&
              paginationType === 'load-more' &&
              pagination &&
              pagination.hasNextPage &&
              rows.length > 0 && (
                <Button
                  mt='4'
                  ref={loadMoreButtonRef}
                  variant='surface'
                  color='primary'
                  size='small'
                  fullWidth
                  onClick={pagination.onLoadMore || (() => {})}
                  disabled={!pagination.hasNextPage || pagination.isFetchingNextPage}
                  startIcon={pagination.isFetchingNextPage ? <Spinner size='1' /> : undefined}
                >
                  {pagination.isFetchingNextPage
                    ? 'Loading...'
                    : hasAnyActiveFilters
                      ? `Load ${pagination.pageSize} more to search`
                      : `Load ${pagination.pageSize} more`}
                </Button>
              )}
          </>
        ) : (
          <Table.Root
            withDividers={isResizing || withDividers === true}
            columns={gridColumns}
            className={tableClasses}
            style={tableCustomProperties as React.CSSProperties}
            noScrollArea={finalNoScrollArea}
            size={size}
          >
            <Table.Header sticky={stickyHeader}>
              {table.getHeaderGroups().map((headerGroup) => {
                const visibleHeaders = headerGroup.headers.filter((h) => !h.isPlaceholder);
                const pinnedLeftColumns: string[] = [];
                const pinnedRightColumns: string[] = [];

                visibleHeaders.forEach((header) => {
                  const meta = header.column.columnDef.meta as DataTableColumnMeta | undefined;
                  const pinned = pinnedColumns[header.id] || meta?.pinned;
                  if (pinned === 'left') {
                    pinnedLeftColumns.push(header.id);
                  }
                });

                for (let i = visibleHeaders.length - 1; i >= 0; i--) {
                  const header = visibleHeaders[i];
                  const meta = header.column.columnDef.meta as DataTableColumnMeta | undefined;
                  const pinned = pinnedColumns[header.id] || meta?.pinned;
                  if (pinned === 'right') {
                    pinnedRightColumns.push(header.id);
                  }
                }

                return (
                  <Table.Row key={headerGroup.id}>
                    {headerGroup.headers.map((header, index) => {
                      const canResize = header.column.getCanResize();
                      const meta = header.column.columnDef.meta as DataTableColumnMeta | undefined;
                      const pinned = pinnedColumns[header.id] || meta?.pinned;
                      const isPinnedLeft = pinned === 'left';
                      const isPinnedRight = pinned === 'right';

                      let leftPosition = 0;
                      if (isPinnedLeft) {
                        const pinnedIndex = pinnedLeftColumns.indexOf(header.id);
                        for (let i = 0; i < pinnedIndex; i++) {
                          const prevHeader = visibleHeaders.find(
                            (h) => h.id === pinnedLeftColumns[i],
                          );
                          if (prevHeader) {
                            const prevMeta = prevHeader.column.columnDef.meta as
                              | DataTableColumnMeta
                              | undefined;
                            const prevSize =
                              table.getState().columnSizing[prevHeader.id] ||
                              (typeof prevMeta?.size === 'number'
                                ? prevMeta.size
                                : prevMeta?.minSize || 150);
                            leftPosition += Number(prevSize);
                          }
                        }
                      }

                      let rightPosition = 0;
                      if (isPinnedRight) {
                        const pinnedIndex = pinnedRightColumns.indexOf(header.id);
                        for (let i = pinnedIndex + 1; i < pinnedRightColumns.length; i++) {
                          const nextHeader = visibleHeaders.find(
                            (h) => h.id === pinnedRightColumns[i],
                          );
                          if (nextHeader) {
                            const nextMeta = nextHeader.column.columnDef.meta as
                              | DataTableColumnMeta
                              | undefined;
                            const nextSize =
                              table.getState().columnSizing[nextHeader.id] ||
                              (typeof nextMeta?.size === 'number'
                                ? nextMeta.size
                                : nextMeta?.minSize || 150);
                            rightPosition += Number(nextSize);
                          }
                        }
                      }

                      const pinnedClasses = [
                        isPinnedLeft ? 'data-table-pinned-left' : '',
                        isPinnedRight ? 'data-table-pinned-right' : '',
                      ]
                        .filter(Boolean)
                        .join(' ');

                      const headerContentAlign =
                        meta?.header?.contentAlign || meta?.contentAlign || 'left';
                      const alignmentClass = `data-table-align-${headerContentAlign}`;

                      return (
                        <Table.HeaderCell
                          key={header.id}
                          className={clsx(
                            'data-table-header-cell',
                            `data-table-column-${index}`,
                            canResize ? 'data-table-resizable' : '',
                            pinnedClasses,
                            alignmentClass,
                          )}
                          style={{
                            ...(isPinnedLeft &&
                              ({
                                '--pinned-left': `${leftPosition}px`,
                                '--pinned-z-index': 2 + pinnedLeftColumns.indexOf(header.id),
                              } as React.CSSProperties)),
                            ...(isPinnedRight &&
                              ({
                                '--pinned-right': `${rightPosition}px`,
                                '--pinned-z-index':
                                  2 +
                                  (pinnedRightColumns.length -
                                    pinnedRightColumns.indexOf(header.id)),
                              } as React.CSSProperties)),
                          }}
                        >
                          {header.isPlaceholder
                            ? null
                            : (() => {
                                const headerMeta = meta?.header;
                                const headerConfig =
                                  typeof header.column.columnDef.header === 'object' &&
                                  !React.isValidElement(header.column.columnDef.header) &&
                                  'title' in (header.column.columnDef.header || {})
                                    ? (header.column.columnDef.header as DataTableHeaderConfig)
                                    : null;
                                const hideHeader =
                                  headerMeta?.hideHeader ?? headerConfig?.hideHeader ?? false;

                                if (hideHeader) {
                                  return null;
                                }

                                return (
                                  <DataTableHeaderRenderer
                                    header={header}
                                    pinnedColumns={pinnedColumns}
                                    onPinChange={onPinChange}
                                  />
                                );
                              })()}

                          {canResize && (
                            <div
                              className={clsx('data-table-resize-handle', {
                                'is-resizing': header.column.getIsResizing(),
                              })}
                              onMouseDown={header.getResizeHandler()}
                              onTouchStart={header.getResizeHandler()}
                              style={{
                                position: 'absolute',
                                right: '-2px',
                                top: 0,
                                height: '100%',
                                width: '4px',
                                cursor: 'col-resize',
                                userSelect: 'none',
                                touchAction: 'none',
                              }}
                            />
                          )}
                        </Table.HeaderCell>
                      );
                    })}
                  </Table.Row>
                );
              })}
            </Table.Header>

            <Table.Body
              style={
                shouldVirtualize
                  ? {
                      minHeight: Math.round(rowVirtualizer.getTotalSize()),
                    }
                  : undefined
              }
            >
              {(loading && showSkeletonOnLoading) || rows?.length ? (
                <>
                  {shouldVirtualize && virtualItems.length > 0 && virtualItems[0].start > 0 && (
                    <div
                      className='table__virtualization-spacer'
                      style={{
                        gridColumn: '1 / -1',
                        height: Math.round(virtualItems[0].start),
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {rowItems.map((virtualRow) => {
                    const row = rows[virtualRow.index];
                    if (!row) return null;

                    const visibleCells = row.getVisibleCells();
                    const pinnedLeftColumns: string[] = [];
                    const pinnedRightColumns: string[] = [];

                    visibleCells.forEach((cell) => {
                      const meta = cell.column.columnDef.meta as DataTableColumnMeta | undefined;
                      const pinned = pinnedColumns[cell.column.id] || meta?.pinned;
                      if (pinned === 'left') {
                        pinnedLeftColumns.push(cell.column.id);
                      }
                    });

                    for (let i = visibleCells.length - 1; i >= 0; i--) {
                      const cell = visibleCells[i];
                      const meta = cell.column.columnDef.meta as DataTableColumnMeta | undefined;
                      const pinned = pinnedColumns[cell.column.id] || meta?.pinned;
                      if (pinned === 'right') {
                        pinnedRightColumns.push(cell.column.id);
                      }
                    }

                    return (
                      <Table.Row
                        key={row.id}
                        className={clsx(
                          'data-table-row',
                          {
                            onRowClick: isRowClickEnabled,
                          },
                          getRowClassName
                            ? getRowClassName(row.original, virtualRow.index)
                            : undefined,
                        )}
                        data-state={row.getIsSelected() && 'selected'}
                        onClick={
                          isRowClickEnabled
                            ? (e: React.MouseEvent) => {
                                const target = e.target as HTMLElement;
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
                                onRowClick?.(row.original);
                              }
                            : undefined
                        }
                        data-index={virtualRow.index}
                        ref={
                          shouldVirtualize
                            ? (node: HTMLTableRowElement | null) => {
                                if (node) rowVirtualizer.measureElement(node);
                              }
                            : undefined
                        }
                      >
                        {visibleCells.map((cell) => {
                          const meta = cell.column.columnDef.meta as
                            | DataTableColumnMeta
                            | undefined;
                          const pinned = pinnedColumns[cell.column.id] || meta?.pinned;
                          const isPinnedLeft = pinned === 'left';
                          const isPinnedRight = pinned === 'right';

                          let leftPosition = 0;
                          if (isPinnedLeft) {
                            const pinnedIndex = pinnedLeftColumns.indexOf(cell.column.id);
                            for (let i = 0; i < pinnedIndex; i++) {
                              const prevCell = visibleCells.find(
                                (c) => c.column.id === pinnedLeftColumns[i],
                              );
                              if (prevCell) {
                                const prevMeta = prevCell.column.columnDef.meta as
                                  | DataTableColumnMeta
                                  | undefined;
                                const prevSize =
                                  table.getState().columnSizing[prevCell.column.id] ||
                                  (typeof prevMeta?.size === 'number'
                                    ? prevMeta.size
                                    : prevMeta?.minSize || 150);
                                leftPosition += Number(prevSize);
                              }
                            }
                          }

                          let rightPosition = 0;
                          if (isPinnedRight) {
                            const pinnedIndex = pinnedRightColumns.indexOf(cell.column.id);
                            for (let i = pinnedIndex + 1; i < pinnedRightColumns.length; i++) {
                              const nextCell = visibleCells.find(
                                (c) => c.column.id === pinnedRightColumns[i],
                              );
                              if (nextCell) {
                                const nextMeta = nextCell.column.columnDef.meta as
                                  | DataTableColumnMeta
                                  | undefined;
                                const nextSize =
                                  table.getState().columnSizing[nextCell.column.id] ||
                                  (typeof nextMeta?.size === 'number'
                                    ? nextMeta.size
                                    : nextMeta?.minSize || 150);
                                rightPosition += Number(nextSize);
                              }
                            }
                          }

                          const pinnedClasses = [
                            isPinnedLeft ? 'data-table-pinned-left' : '',
                            isPinnedRight ? 'data-table-pinned-right' : '',
                          ]
                            .filter(Boolean)
                            .join(' ');

                          const originalColumn = originalColumnsMap.get(cell.column.id);
                          const cellMeta =
                            (originalColumn?.meta as DataTableColumnMeta | undefined) ||
                            (cell.column.columnDef.meta as DataTableColumnMeta | undefined);
                          const isAutoSize = cellMeta?.size === 'auto';
                          const autoSizeClass = isAutoSize ? 'data-table-cell-auto' : '';

                          const contentAlign =
                            cellMeta?.cell?.contentAlign ||
                            cellMeta?.contentAlign ||
                            cellMeta?.header?.contentAlign ||
                            'left';

                          const alignmentClass = `data-table-align-${contentAlign}`;

                          const cellClassName =
                            typeof cellMeta?.cellClassName === 'function'
                              ? cellMeta.cellClassName(cell.row.original, cell.row.index)
                              : cellMeta?.cellClassName;

                          const cellClasses = [
                            pinnedClasses,
                            autoSizeClass,
                            alignmentClass,
                            cellClassName,
                          ]
                            .filter(Boolean)
                            .join(' ');

                          return (
                            <Table.Cell
                              key={cell.id}
                              className={clsx('data-table-cell', cellClasses)}
                              style={{
                                ...(isPinnedLeft &&
                                  ({
                                    '--pinned-left': `${leftPosition}px`,
                                    '--pinned-z-index':
                                      1 + pinnedLeftColumns.indexOf(cell.column.id),
                                  } as React.CSSProperties)),
                                ...(isPinnedRight &&
                                  ({
                                    '--pinned-right': `${rightPosition}px`,
                                    '--pinned-z-index':
                                      1 +
                                      (pinnedRightColumns.length -
                                        pinnedRightColumns.indexOf(cell.column.id)),
                                  } as React.CSSProperties)),
                              }}
                            >
                              <DataTableCellRenderer cell={cell} table={table} />
                            </Table.Cell>
                          );
                        })}
                      </Table.Row>
                    );
                  })}

                  {shouldVirtualize &&
                    virtualItems.length > 0 &&
                    (() => {
                      const totalSize = rowVirtualizer.getTotalSize();
                      const lastItem = virtualItems[virtualItems.length - 1];
                      const remainingHeight = totalSize - lastItem.end;
                      return remainingHeight > 0 ? (
                        <div
                          className='table__virtualization-spacer'
                          style={{
                            gridColumn: '1 / -1',
                            height: Math.round(remainingHeight),
                            pointerEvents: 'none',
                          }}
                        />
                      ) : null;
                    })()}
                </>
              ) : (
                !loading && (
                  <Table.Row className='data-table-empty-row'>
                    <Table.Cell className='data-table-empty-cell' style={{ gridColumn: '1 / -1' }}>
                      {(() => {
                        // Check if we can load more
                        const canLoadMore =
                          enablePagination &&
                          paginationType === 'load-more' &&
                          pagination?.hasNextPage &&
                          pagination?.onLoadMore;

                        if (isFilteredEmpty) {
                          // Determine description based on active filters
                          const hasActiveSearch = globalFilterState.trim().length > 0;
                          const hasActiveColumnFilters = table.getState().columnFilters.length > 0;
                          let description = 'No items match your filters.';
                          if (
                            hasActiveSearch &&
                            !hasActiveColumnFilters &&
                            !hasActiveRuleFiltering
                          ) {
                            description = `No items match your search "${globalFilterState}". Try adjusting your search terms.`;
                          } else if (hasActiveSearch) {
                            description = `No items match your search "${globalFilterState}" and filters. Try adjusting your search terms or filters.`;
                          } else {
                            description =
                              'No items match your filters. Try adjusting your filters.';
                          }

                          return (
                            <EmptyContent
                              className='data-table-empty'
                              size='medium'
                              icon={<IconFileSearch />}
                              title='No results found'
                              description={description}
                            >
                              <Flex gap='2' wrap='wrap' justify='center'>
                                {hasActiveSearch && (
                                  <Button
                                    variant='outlined'
                                    color='secondary'
                                    onClick={() => setGlobalFilterState('')}
                                  >
                                    Clear search
                                  </Button>
                                )}
                                {canLoadMore && (
                                  <Button
                                    variant='surface'
                                    color='primary'
                                    onClick={pagination.onLoadMore}
                                    disabled={
                                      !pagination.hasNextPage || pagination.isFetchingNextPage
                                    }
                                    startIcon={
                                      pagination.isFetchingNextPage ? (
                                        <Spinner size='1' />
                                      ) : undefined
                                    }
                                  >
                                    {pagination.isFetchingNextPage
                                      ? 'Loading...'
                                      : `Load ${pagination.pageSize} more`}
                                  </Button>
                                )}
                              </Flex>
                            </EmptyContent>
                          );
                        }

                        // Default empty state (no data at all)
                        return (
                          customEmptyContent || (
                            <EmptyContent
                              className='data-table-empty'
                              size='medium'
                              icon={emptyIcon}
                              description={emptyMessage}
                            />
                          )
                        );
                      })()}
                    </Table.Cell>
                  </Table.Row>
                )
              )}

              {enablePagination &&
                paginationType === 'load-more' &&
                pagination &&
                pagination.hasNextPage &&
                rows.length > 0 && (
                  <Table.Row ref={loadMoreRef} className='data-table-load-more-row'>
                    <Table.Cell
                      className='data-table-load-more-cell'
                      style={{ gridColumn: '1 / -1' }}
                    >
                      {(() => {
                        // Determine button text based on whether filters are active
                        const buttonText = pagination.isFetchingNextPage
                          ? 'Loading...'
                          : hasAnyActiveFilters
                            ? `Load ${pagination.pageSize} more to search`
                            : `Load ${pagination.pageSize} more`;

                        return (
                          <Button
                            ref={loadMoreButtonRef}
                            variant='surface'
                            color='primary'
                            size='small'
                            fullWidth
                            onClick={pagination.onLoadMore || (() => {})}
                            disabled={!pagination.hasNextPage || pagination.isFetchingNextPage}
                            startIcon={
                              pagination.isFetchingNextPage ? <Spinner size='1' /> : undefined
                            }
                          >
                            {buttonText}
                          </Button>
                        );
                      })()}
                    </Table.Cell>
                  </Table.Row>
                )}
            </Table.Body>
          </Table.Root>
        )}
      </Flex>

      {enablePagination && (enablePagination || afterSlot) && (
        <Flex
          direction='column'
          gap='2'
          className={clsx('data-table__sticked-footer', {
            'data-table__sticked-divider--footer': shouldShowDividers,
          })}
          style={{ flexShrink: 0 }}
        >
          {enablePagination && paginationType === 'standard' && (
            <DataTablePagination
              table={table}
              pageSizeOptions={pageSizeOptions}
              totalCount={pagination?.totalCount}
              manualPagination={manualPagination}
              onPaginationChange={pagination?.onPaginationChange}
            />
          )}

          {enablePagination && paginationType === 'load-more' && pagination && (
            <Flex gap='2' align='center' justify='between' wrap='wrap'>
              {pagination.pageSizeOptions &&
                pagination.pageSizeOptions.length > 0 &&
                pagination.onPageSizeChange && (
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button
                        variant='outlined'
                        size='small'
                        endIcon={<IconChevronDown size={14} />}
                      >
                        {pagination.pageSize}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent variant='soft' align='center'>
                      {pagination.pageSizeOptions.map((s) => (
                        <DropdownMenuItem key={s} asChild>
                          <ListItem
                            primary={s.toString()}
                            onClick={() => pagination.onPageSizeChange?.(s)}
                            selected={pagination.pageSize === s}
                          />
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

              {pagination.onAutoLoadChange && (
                <VisuallyHidden>
                  <Button
                    asChild
                    variant='outlined'
                    size='small'
                    onClick={() => pagination.onAutoLoadChange?.(!pagination.autoLoad)}
                  >
                    <Flex>
                      Auto load{' '}
                      <Switch
                        checked={pagination.autoLoad ?? false}
                        onCheckedChange={(checked) => {
                          pagination.onAutoLoadChange?.(checked);
                        }}
                        size='small'
                        color='primary'
                      />
                    </Flex>
                  </Button>
                </VisuallyHidden>
              )}

              {(() => {
                const loadedCount = pagination.loadedCount ?? data.length;
                const countMessage = pagination.hasNextPage
                  ? pagination.totalCount !== undefined
                    ? `Showing ${loadedCount} of ${pagination.totalCount} results`
                    : `Showing ${loadedCount} results`
                  : pagination.totalCount !== undefined
                    ? `Loaded ${loadedCount} of ${pagination.totalCount} results`
                    : `Loaded ${loadedCount} results`;
                return (
                  <Text size='2xsmall' color='secondary'>
                    {countMessage}
                  </Text>
                );
              })()}
            </Flex>
          )}

          {afterSlot}
        </Flex>
      )}
    </Flex>
  );
}
