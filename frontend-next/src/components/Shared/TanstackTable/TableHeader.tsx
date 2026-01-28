'use client';

import { flexRender, type Table as TanStackTableType } from '@tanstack/react-table';
import {
  IconArrowDown,
  IconArrowUp,
  IconEyeOff,
  IconGripVertical,
  IconPin,
  IconX,
} from '@tabler/icons-react';
import clsx from 'clsx';
import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui';

export interface TableHeaderProps<TData> {
  table: TanStackTableType<TData>;
  className?: string;
  style?: React.CSSProperties;
  sticky?: boolean;
}

export function TableHeader<TData>({
  table,
  className,
  style,
  sticky = true,
}: TableHeaderProps<TData>) {
  const [draggedColumnId, setDraggedColumnId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const computedClassName = clsx(
    'rt-TableHeader',
    'table__header',
    {
      'table__header--sticky': sticky,
    },
    'tanstack-table__header',
    className,
  );

  const handleDragStart = (e: React.DragEvent, columnId: string) => {
    // Prevent drag if clicking on menu button or dropdown menu
    if (
      (e.target as HTMLElement).closest('button') ||
      (e.target as HTMLElement).closest('[role="menu"]') ||
      (e.target as HTMLElement).closest('[data-radix-portal]')
    ) {
      e.preventDefault();
      return;
    }
    setDraggedColumnId(columnId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', columnId);
    // Set drag image
    if (e.currentTarget instanceof HTMLElement) {
      e.dataTransfer.setDragImage(e.currentTarget, 0, 0);
    }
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
      // Fallback to all column IDs if columnOrder is empty
      const allColumnIds =
        currentOrder.length > 0 ? currentOrder : table.getAllLeafColumns().map((col) => col.id);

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
    <div className={computedClassName} style={style}>
      {table.getHeaderGroups().map((headerGroup) => (
        <div
          key={headerGroup.id}
          className={clsx('rt-TableRow', 'table__row', 'tanstack-table__row')}
        >
          {headerGroup.headers.map((header) => {
            const canSort = header.column.getCanSort();
            const sortDirection = header.column.getIsSorted();
            const columnPinning = table.getState().columnPinning;
            const isPinnedLeft = (columnPinning?.left || []).includes(header.column.id);
            const isPinnedRight = (columnPinning?.right || []).includes(header.column.id);

            const handleSortAsc = (e: Event) => {
              e.stopPropagation();
              if (canSort) {
                header.column.toggleSorting(false, true);
              }
            };

            const handleSortDesc = (e: Event) => {
              e.stopPropagation();
              if (canSort) {
                header.column.toggleSorting(true, true);
              }
            };

            const handleResetSort = (e: Event) => {
              e.stopPropagation();
              if (canSort && sortDirection) {
                header.column.clearSorting();
              }
            };

            const handlePinLeft = (e: React.MouseEvent | Event) => {
              e.stopPropagation();
              const currentPinning = table.getState().columnPinning;
              const leftPinned = currentPinning?.left || [];

              if (isPinnedLeft) {
                // Unpin
                table.setColumnPinning({
                  left: leftPinned.filter((id) => id !== header.column.id),
                  right: currentPinning?.right || [],
                });
              } else {
                // Pin to left
                table.setColumnPinning({
                  left: [...leftPinned, header.column.id],
                  right: (currentPinning?.right || []).filter((id) => id !== header.column.id),
                });
              }
            };

            const handlePinRight = (e: React.MouseEvent | Event) => {
              e.stopPropagation();
              const currentPinning = table.getState().columnPinning;
              const rightPinned = currentPinning?.right || [];

              if (isPinnedRight) {
                // Unpin
                table.setColumnPinning({
                  left: currentPinning?.left || [],
                  right: rightPinned.filter((id) => id !== header.column.id),
                });
              } else {
                // Pin to right
                table.setColumnPinning({
                  left: (currentPinning?.left || []).filter((id) => id !== header.column.id),
                  right: [...rightPinned, header.column.id],
                });
              }
            };

            const handleHideColumn = (e: Event) => {
              e.stopPropagation();
              header.column.toggleVisibility(false);
            };

            const isDragging = draggedColumnId === header.column.id;
            const isDragOver = dragOverColumnId === header.column.id;

            return (
              <div
                key={header.id}
                className={clsx(
                  'rt-TableColumnHeaderCell',
                  'table__header-cell',
                  'tanstack-table__header-cell',
                  {
                    'tanstack-table__header-cell_dragging': isDragging,
                    'tanstack-table__header-cell_drag-over': isDragOver,
                  },
                )}
                draggable={false}
                onMouseDown={(e) => {
                  // Only allow drag if clicking on drag handle
                  const isDragHandle = (e.target as HTMLElement).closest(
                    '.tanstack-table__header-cell-drag-handle',
                  );
                  if (isDragHandle) {
                    // Enable dragging only when clicking on drag handle
                    const element = e.currentTarget as HTMLElement;
                    element.setAttribute('draggable', 'true');
                    return;
                  }
                  // Prevent drag for all other clicks
                  const element = e.currentTarget as HTMLElement;
                  element.setAttribute('draggable', 'false');
                }}
                onDragStart={(e) => {
                  // Only allow drag if dragging from drag handle
                  const isDragHandle = (e.target as HTMLElement).closest(
                    '.tanstack-table__header-cell-drag-handle',
                  );
                  if (!isDragHandle) {
                    e.preventDefault();
                    return;
                  }
                  handleDragStart(e, header.column.id);
                }}
                onDragOver={(e) => handleDragOver(e, header.column.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, header.column.id)}
                onDragEnd={(e) => {
                  const element = e.currentTarget as HTMLElement;
                  element.setAttribute('draggable', 'false');
                  handleDragEnd();
                }}
              >
                {header.isPlaceholder ? null : (
                  <div className='tanstack-table__header-cell-content'>
                    <div
                      className='tanstack-table__header-cell-drag-handle'
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <IconGripVertical size={14} className='tanstack-table__drag-handle-icon' />
                    </div>
                    {(isPinnedLeft || isPinnedRight) && (
                      <button
                        className='tanstack-table__header-cell-pin-button'
                        type='button'
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isPinnedLeft) {
                            handlePinLeft(e);
                          } else if (isPinnedRight) {
                            handlePinRight(e);
                          }
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                        title='Unpin column'
                      >
                        <IconPin
                          size={14}
                          style={{
                            transform: isPinnedLeft ? 'rotate(-45deg)' : 'rotate(45deg)',
                          }}
                        />
                      </button>
                    )}
                    <DropdownMenu
                      open={openMenuId === header.column.id}
                      onOpenChange={(open) => {
                        setOpenMenuId(open ? header.column.id : null);
                      }}
                    >
                      <DropdownMenuTrigger>
                        <button
                          className='tanstack-table__header-cell-clickable-area'
                          type='button'
                          onClick={(e) => {
                            // Prevent menu opening if clicking on drag handle
                            if (
                              (e.target as HTMLElement).closest(
                                '.tanstack-table__header-cell-drag-handle',
                              )
                            ) {
                              e.preventDefault();
                              e.stopPropagation();
                              return;
                            }
                          }}
                        >
                          <div className='tanstack-table__header-cell-text'>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </div>
                          {canSort && sortDirection && (
                            <div className='tanstack-table__header-cell-sort-icon'>
                              {sortDirection === 'asc' ? (
                                <IconArrowUp
                                  size={14}
                                  className='tanstack-table__header-cell-sort-icon_active'
                                />
                              ) : (
                                <IconArrowDown
                                  size={14}
                                  className='tanstack-table__header-cell-sort-icon_active'
                                />
                              )}
                            </div>
                          )}
                          <div
                            className={clsx(
                              'tanstack-table__header-cell-menu-button',
                              openMenuId === header.column.id &&
                                'tanstack-table__header-cell-menu-button_visible',
                            )}
                          >
                            {/*<ChevronDown size={14} className='tanstack-table__header-cell-menu-icon' />*/}
                          </div>
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent style={{ minWidth: '160px' }} align='end'>
                        {canSort && (
                          <>
                            <DropdownMenuItem onSelect={handleSortAsc}>
                              <div className='tanstack-table__menu-item'>
                                <IconArrowUp size={14} />
                                <span>Sort asc</span>
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={handleSortDesc}>
                              <div className='tanstack-table__menu-item'>
                                <IconArrowDown size={14} />
                                <span>Sort desc</span>
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={handleResetSort} disabled={!sortDirection}>
                              <div className='tanstack-table__menu-item'>
                                <IconX size={14} />
                                <span>Reset sort</span>
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem onSelect={handlePinLeft}>
                          <div className='tanstack-table__menu-item'>
                            <IconPin size={14} style={{ transform: 'rotate(-45deg)' }} />
                            <span>Pin to left</span>
                          </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={handlePinRight}>
                          <div className='tanstack-table__menu-item'>
                            <IconPin size={14} style={{ transform: 'rotate(45deg)' }} />
                            <span>Pin to right</span>
                          </div>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={handleHideColumn}>
                          <div className='tanstack-table__menu-item'>
                            <IconEyeOff size={14} />
                            <span>Hide column</span>
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
