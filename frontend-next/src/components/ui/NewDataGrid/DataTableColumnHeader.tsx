'use client';

import {
  IconArrowLeft,
  IconArrowRight,
  IconChevronDown,
  IconChevronUp,
  IconDots,
  IconEyeOff,
  IconPinEnd,
  IconSelector,
  IconSortAscending,
  IconSortDescending,
  IconX,
} from '@tabler/icons-react';
import type { Column } from '@tanstack/react-table';
import clsx from 'clsx';
import React, { type ReactNode } from 'react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Flex,
  ListItem,
} from '@/components/ui';

interface DataTableColumnHeaderProps<TData, TValue>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  column: Column<TData, TValue>;
  title: ReactNode;
  canSort?: boolean;
  canHide?: boolean;
  canPin?: boolean;
  currentPinned?: 'left' | 'right' | null;
  onPinChange?: (columnId: string, pinned: 'left' | 'right' | null) => void;
  infoSlot?: ReactNode;
  textAlign?: 'left' | 'center' | 'right';
  contentAlign?: 'left' | 'center' | 'right';
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  canSort = true,
  canHide = true,
  canPin = true,
  currentPinned = null,
  onPinChange,
  infoSlot,
  textAlign = 'left',
  contentAlign,
  className,
  ...props
}: DataTableColumnHeaderProps<TData, TValue>) {
  // Use contentAlign if provided, otherwise fall back to textAlign for backward compatibility
  const alignment = contentAlign ?? textAlign;

  // For Flex container inside Grid cell, use justifyContent
  const alignStyle = {
    justifyContent:
      alignment === 'right' ? 'flex-end' : alignment === 'center' ? 'center' : 'flex-start',
  };

  const sorted = column.getIsSorted();
  const hasAnyOptions = canSort || canHide || canPin;

  // Determine icon for button
  const getButtonIcon = () => {
    if (canSort) {
      if (sorted === 'desc') {
        return <IconChevronDown className='data-table-column-header__sort-icon' />;
      } else if (sorted === 'asc') {
        return <IconChevronUp className='data-table-column-header__sort-icon' />;
      } else {
        return <IconSelector className='data-table-column-header__sort-icon' />;
      }
    }
    return <IconDots className='data-table-column-header__sort-icon' />;
  };

  return (
    <Flex
      align='center'
      gap='2'
      className={clsx('data-table-column-header', className)}
      style={alignStyle}
      {...props}
    >
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button
            variant='ghost'
            size='small'
            className='data-table-column-header__trigger'
            endIcon={getButtonIcon()}
          >
            <span className='data-table-column-header__title'>{title}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' variant='soft'>
          {canSort && (
            <>
              <DropdownMenuItem asChild>
                <ListItem
                  primary='Sort ascending'
                  startIcon={<IconSortAscending />}
                  onClick={() => column.toggleSorting(false)}
                />
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <ListItem
                  primary='Sort descending'
                  startIcon={<IconSortDescending />}
                  onClick={() => column.toggleSorting(true)}
                />
              </DropdownMenuItem>
              {sorted && (
                <DropdownMenuItem asChild>
                  <ListItem
                    primary='Clear sort'
                    startIcon={<IconDots />}
                    onClick={() => column.clearSorting()}
                  />
                </DropdownMenuItem>
              )}
            </>
          )}
          {canPin && (
            <>
              {canSort && <DropdownMenuSeparator />}
              <DropdownMenuItem asChild disabled={!onPinChange}>
                <ListItem
                  primary='Pin to left'
                  startIcon={<IconArrowLeft />}
                  onClick={() => onPinChange?.(column.id, 'left')}
                  endIcon={currentPinned === 'left' ? <IconPinEnd size={14} /> : undefined}
                />
              </DropdownMenuItem>
              <DropdownMenuItem asChild disabled={!onPinChange}>
                <ListItem
                  primary='Pin to right'
                  startIcon={<IconArrowRight />}
                  onClick={() => onPinChange?.(column.id, 'right')}
                  endIcon={currentPinned === 'right' ? <IconPinEnd size={14} /> : undefined}
                />
              </DropdownMenuItem>
              {currentPinned && (
                <DropdownMenuItem asChild disabled={!onPinChange}>
                  <ListItem
                    primary='Unpin'
                    startIcon={<IconX />}
                    onClick={() => onPinChange?.(column.id, null)}
                  />
                </DropdownMenuItem>
              )}
            </>
          )}
          {canHide && (
            <>
              {(canSort || canPin) && <DropdownMenuSeparator />}
              <DropdownMenuItem asChild>
                <ListItem
                  primary='Hide column'
                  startIcon={<IconEyeOff />}
                  onClick={() => column.toggleVisibility(false)}
                />
              </DropdownMenuItem>
            </>
          )}
          {!hasAnyOptions && (
            <DropdownMenuItem disabled>
              <ListItem primary='No actions available' />
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {infoSlot}
    </Flex>
  );
}
