'use client';

import {
  IconChevronDown,
  IconSearch,
  IconSelector,
  IconSortAscending,
  IconSortDescending,
  IconX,
} from '@tabler/icons-react';
import type { Table } from '@tanstack/react-table';
import React from 'react';
import { DataTableViewOptions } from './DataTableViewOptions';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Flex,
  ListItem,
  Spinner,
  Switch,
  TextField,
} from '@/components/ui';

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
  searchPlaceholder?: string;
  leftSlot?: React.ReactNode;
  centerSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  sortingDropdown?: {
    enabled: boolean;
    options: Array<{ id: string; label: string }>;
    allowDirection?: boolean;
  };
  enableColumnVisibility?: boolean;
  // Column pinning
  pinnedColumns?: Record<string, 'left' | 'right'>;
  onPinChange?: (columnId: string, pinned: 'left' | 'right' | null) => void;
  onResetToDefaults?: () => void;
  // Load More settings
  showLoadMoreSettings?: boolean;
  autoLoad?: boolean;
  onAutoLoadChange?: (autoLoad: boolean) => void;
  isFetchingNextPage?: boolean;
}

export function DataTableToolbar<TData>({
  table,
  globalFilter,
  onGlobalFilterChange,
  searchPlaceholder = 'Search...',
  leftSlot,
  centerSlot,
  rightSlot,
  bottomSlot,
  sortingDropdown,
  enableColumnVisibility = true,
  pinnedColumns,
  onPinChange,
  onResetToDefaults,
  showLoadMoreSettings = false,
  autoLoad = false,
  onAutoLoadChange,
  isFetchingNextPage = false,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0 || !!globalFilter;
  const sortingState = table.getState().sorting;
  const currentSorting = sortingState[0];
  const currentSortId = currentSorting?.id;
  const currentSortDesc = Boolean(currentSorting?.desc);

  const sortingEnabled = Boolean(sortingDropdown?.enabled && sortingDropdown.options.length > 0);
  const allowDirection = Boolean(sortingDropdown?.allowDirection);

  const currentSortLabel = React.useMemo(() => {
    if (!sortingEnabled) return '';
    const match = sortingDropdown?.options.find((o) => o.id === currentSortId);
    return match?.label ?? 'Sort';
  }, [sortingDropdown?.options, sortingEnabled, currentSortId]);

  const setSort = React.useCallback(
    (nextId: string | undefined, nextDesc: boolean) => {
      if (!nextId) {
        table.setSorting([]);
        return;
      }
      table.setSorting([{ id: nextId, desc: nextDesc }]);
    },
    [table],
  );

  return (
    <div className='data-table-toolbar'>
      <div className='data-table-toolbar__main'>
        <Flex className='data-table-toolbar__left' align='center' gap='3'>
          {/* Search */}
          <TextField
            placeholder={searchPlaceholder}
            value={globalFilter ?? ''}
            onChange={(e) => onGlobalFilterChange(e.target.value)}
            startSlot={<IconSearch />}
            size='small'
            className='data-table-toolbar__search-input'
            variant='outlined'
            endSlot={
              isFiltered && (
                <Button
                  variant='soft'
                  size='xsmall'
                  isIconOnly
                  color='error'
                  onClick={() => {
                    table.resetColumnFilters();
                    onGlobalFilterChange('');
                  }}
                  className='data-table-toolbar__reset'
                  title='Reset'
                >
                  <IconX />
                </Button>
              )
            }
          />

          {/* Left slot (after search) */}
          {leftSlot}

          {/* Sorting dropdown (useful for custom views without header sorting) */}
          {sortingEnabled && (
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  variant='outlined'
                  size='small'
                  startIcon={
                    currentSortId ? (
                      currentSortDesc ? (
                        <IconSortDescending />
                      ) : (
                        <IconSortAscending />
                      )
                    ) : (
                      <IconSelector />
                    )
                  }
                  endIcon={<IconChevronDown size={14} />}
                >
                  {currentSortId ? currentSortLabel : 'Sort'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='start' variant='soft'>
                {allowDirection && (
                  <>
                    <DropdownMenuItem asChild onSelect={(e) => e.preventDefault()}>
                      <ListItem
                        primary='Descending'
                        endIcon={
                          <Switch
                            checked={currentSortDesc}
                            onCheckedChange={(checked) => {
                              setSort(currentSortId, checked);
                            }}
                            size='small'
                            color='primary'
                          />
                        }
                        onClick={() => {
                          setSort(currentSortId, !currentSortDesc);
                        }}
                      />
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}

                {sortingDropdown?.options.map((opt) => (
                  <DropdownMenuItem key={opt.id} asChild>
                    <ListItem
                      primary={opt.label}
                      selected={opt.id === currentSortId}
                      onClick={() => {
                        setSort(opt.id, allowDirection ? currentSortDesc : false);
                      }}
                    />
                  </DropdownMenuItem>
                ))}

                {currentSortId && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <ListItem
                        primary='Clear sort'
                        startIcon={<IconX size={14} />}
                        onClick={() => {
                          table.setSorting([]);
                        }}
                      />
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Column Visibility */}
          {enableColumnVisibility && (
            <DataTableViewOptions
              table={table}
              pinnedColumns={pinnedColumns}
              onPinChange={onPinChange}
              onResetToDefaults={onResetToDefaults}
            />
          )}

          {/* Load More Settings */}
          {showLoadMoreSettings && onAutoLoadChange && (
            <Button
              asChild
              variant='outlined'
              size='small'
              onClick={() => onAutoLoadChange(!autoLoad)}
              className='data-table-toolbar__auto-load-button'
              endIcon={
                <Switch
                  checked={autoLoad}
                  onCheckedChange={(checked) => {
                    onAutoLoadChange(checked);
                  }}
                  size='small'
                  color='primary'
                />
              }
            >
              <Flex style={{ position: 'relative' }}>
                Auto load
                {isFetchingNextPage && (
                  <Spinner
                    size='3'
                    style={{
                      position: 'absolute',
                      right: 'calc(var(--space-2) * -1 - 2px)',
                      top: 'calc(var(--space-1) * 0.1)',
                      transform: 'translateY(-50%)',
                      background: 'var(--gray-1)',
                      border: '3px solid var(--gray-1)',
                      color: 'var(--gray-12)',
                      padding: 3,
                      display: 'flex',
                      borderRadius: '50%',

                      boxSizing: 'border-box',
                    }}
                  />
                )}
                <Switch
                  checked={autoLoad}
                  onCheckedChange={(checked) => {
                    onAutoLoadChange(checked);
                  }}
                  size='small'
                  color='primary'
                />
              </Flex>
            </Button>
          )}
        </Flex>

        {/* Center slot */}
        <div className='data-table-toolbar__center'>{centerSlot}</div>

        {/* Right slot */}
        <div className='data-table-toolbar__right'>{rightSlot}</div>
      </div>

      {/* Bottom slot */}
      {bottomSlot && <div className='data-table-toolbar__bottom'>{bottomSlot}</div>}
    </div>
  );
}
