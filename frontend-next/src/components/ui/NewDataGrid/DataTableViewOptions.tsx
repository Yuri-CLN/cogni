'use client';

import {
  IconColumns2,
  IconEye,
  IconEyeOff,
  IconGripVertical,
  IconLock,
  IconPinEnd,
  IconRefresh,
} from '@tabler/icons-react';
import type { Table } from '@tanstack/react-table';
import clsx from 'clsx';
import React, { useState } from 'react';
import type { DataTableColumnMeta } from './types';
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Flex,
  ListItem,
  Switch,
  VisuallyHidden,
} from '@/components/ui';

interface DataTableViewOptionsProps<TData> {
  table: Table<TData>;
  pinnedColumns?: Record<string, 'left' | 'right'>;
  onPinChange?: (columnId: string, pinned: 'left' | 'right' | null) => void;
  onResetToDefaults?: () => void;
}

export function DataTableViewOptions<TData>({
  table,
  pinnedColumns = {},
  onPinChange: _onPinChange,
  onResetToDefaults,
}: DataTableViewOptionsProps<TData>) {
  void _onPinChange;
  const [draggedColumnId, setDraggedColumnId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);

  const allColumns = table.getAllColumns();
  const columns = allColumns.filter(
    (column) =>
      (typeof column.accessorFn !== 'undefined' || column.id !== 'select') &&
      !(column.columnDef.meta as DataTableColumnMeta)?.systemColumn &&
      !(column.columnDef.meta as DataTableColumnMeta)?.filter?.hidden,
  );

  // Get column order from table state or use default order
  const columnOrder = table.getState().columnOrder;
  const orderedColumns =
    columnOrder.length > 0
      ? columnOrder
          .map((id) => columns.find((col) => col.id === id))
          .filter((col): col is (typeof columns)[0] => col !== undefined)
          .concat(columns.filter((col) => !columnOrder.includes(col.id)))
      : columns;

  const optionalColumns = orderedColumns.filter(
    (column) => !(column.columnDef.meta as DataTableColumnMeta)?.required && column.getCanHide(),
  );

  const visibleOptionalColumns = optionalColumns.filter((column) => column.getIsVisible());
  const hiddenOptionalColumns = optionalColumns.filter((column) => !column.getIsVisible());
  const hiddenCount = hiddenOptionalColumns.length;

  const toggleAllColumns = (visible: boolean) => {
    optionalColumns.forEach((column) => {
      column.toggleVisibility(visible);
    });
  };

  const hasVisibleOptionalColumns = visibleOptionalColumns.length > 0;
  const hasHiddenOptionalColumns = hiddenOptionalColumns.length > 0;

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, columnId: string) => {
    setDraggedColumnId(columnId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', columnId);
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    if (draggedColumnId && draggedColumnId !== columnId) {
      setDragOverColumnId(columnId);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumnId(null);
  };

  const handleDrop = (e: React.DragEvent, targetColumnId: string) => {
    e.preventDefault();
    if (draggedColumnId && draggedColumnId !== targetColumnId) {
      const currentOrder = table.getState().columnOrder;
      const allColumnIds =
        currentOrder.length > 0 ? currentOrder : orderedColumns.map((col) => col.id);

      const sourceIndex = allColumnIds.indexOf(draggedColumnId);
      const targetIndex = allColumnIds.indexOf(targetColumnId);

      if (sourceIndex !== -1 && targetIndex !== -1) {
        const newColumnOrder = [...allColumnIds];
        newColumnOrder.splice(sourceIndex, 1);
        newColumnOrder.splice(targetIndex, 0, draggedColumnId);
        table.setColumnOrder(newColumnOrder);
      }
    }
    setDraggedColumnId(null);
    setDragOverColumnId(null);
  };

  const handleDragEnd = () => {
    setDraggedColumnId(null);
    setDragOverColumnId(null);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant='outlined' size='small' startIcon={<IconColumns2 />}>
          Columns
          {hiddenCount > 0 && ` (${hiddenCount} hidden)`}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='data-table-view-options' variant='soft'>
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Show/Hide All Actions */}
        <DropdownMenuItem asChild>
          <ListItem
            primary='Show all columns'
            startIcon={<IconEye />}
            onClick={() => toggleAllColumns(true)}
            disabled={!hasHiddenOptionalColumns}
          />
        </DropdownMenuItem>

        <VisuallyHidden>
          <DropdownMenuItem asChild>
            <ListItem
              primary='Hide all columns'
              startIcon={<IconEyeOff />}
              onClick={() => toggleAllColumns(false)}
              disabled={!hasVisibleOptionalColumns}
            />
          </DropdownMenuItem>
        </VisuallyHidden>

        {onResetToDefaults && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <ListItem
                size='2xsmall'
                primary='Reset to defaults'
                startIcon={<IconRefresh />}
                onClick={() => onResetToDefaults()}
              />
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />

        {/* Individual Column Toggles */}
        {orderedColumns.map((column) => {
          const isVisible = column.getIsVisible();
          const isRequired =
            (column.columnDef.meta as DataTableColumnMeta)?.required || !column.getCanHide();
          const columnName =
            typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id;
          const isDragging = draggedColumnId === column.id;
          const isDragOver = dragOverColumnId === column.id;

          // Get pinned state
          const meta = column.columnDef.meta as DataTableColumnMeta | undefined;
          const pinned = pinnedColumns[column.id] || meta?.pinned;
          const isPinnedLeft = pinned === 'left';
          const isPinnedRight = pinned === 'right';

          const handleToggle = (checked: boolean) => {
            if (!isRequired) {
              column.toggleVisibility(checked);
            }
          };

          return (
            <DropdownMenuItem
              key={column.id}
              asChild
              onSelect={(e) => e.preventDefault()}
              className={clsx('data-table-view-options-item', {
                'data-table-view-options-item-dragging': isDragging,
                'data-table-view-options-item-drag-over': isDragOver,
              })}
              draggable
              onDragStart={(e) => handleDragStart(e, column.id)}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, column.id)}
              onDragEnd={handleDragEnd}
            >
              <Flex
                align='center'
                gap='2'
                style={{
                  width: '100%',
                  opacity: isDragging ? 0.5 : 1,
                  borderLeft: isDragOver ? '2px solid var(--accent-9)' : 'none',
                  paddingLeft: isDragOver ? 'calc(var(--space-2) - 2px)' : 'var(--space-2)',
                }}
              >
                {/* Drag Handle */}
                <div
                  className='data-table-view-options-item-drag-handle'
                  style={{
                    cursor: 'grab',
                    display: 'flex',
                    alignItems: 'center',
                    color: 'var(--gray-9)',
                    flexShrink: 0,
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <IconGripVertical size={14} />
                </div>

                {/* Pin Icon */}
                {(isPinnedLeft || isPinnedRight) && (
                  <IconPinEnd
                    size={14}
                    style={{
                      color: 'var(--accent-9)',
                      flexShrink: 0,
                    }}
                  />
                )}

                {/* Column Name with Badge */}
                <Flex align='center' gap='2' style={{ flex: 1, minWidth: 0 }}>
                  <ListItem
                    primary={columnName}
                    startIcon={isRequired ? <IconLock size={14} /> : undefined}
                    endIcon={
                      <Flex align='center' gap='2'>
                        {/* Pinned Badge */}
                        {isPinnedLeft && (
                          <Badge size='xsmall' variant='soft' color='primary'>
                            Left
                          </Badge>
                        )}
                        {isPinnedRight && (
                          <Badge size='xsmall' variant='soft' color='primary'>
                            Right
                          </Badge>
                        )}
                        {/* Visibility Switch */}
                        <Switch
                          color='primary'
                          highContrast
                          checked={isVisible}
                          onCheckedChange={(checked) => {
                            handleToggle(checked);
                          }}
                          onClick={(e: React.MouseEvent) => {
                            // Prevent event bubbling to avoid double toggle
                            e.stopPropagation();
                          }}
                          disabled={isRequired}
                          size='small'
                        />
                      </Flex>
                    }
                    onClick={(e: React.MouseEvent) => {
                      // Only toggle if click was not on the Switch or drag handle
                      const target = e.target as HTMLElement;
                      if (
                        !target.closest('.switch') &&
                        !target.closest('.switch-wrapper') &&
                        !target.closest('.data-table-view-options-item-drag-handle')
                      ) {
                        if (!isRequired) {
                          handleToggle(!isVisible);
                        }
                      }
                    }}
                    disableHoverEffect={true}
                    noPadding={true}
                    style={{ flex: 1, minWidth: 0 }}
                  />
                </Flex>
              </Flex>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
