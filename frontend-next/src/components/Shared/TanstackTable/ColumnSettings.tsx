'use client';

import { type Table as TanStackTableType } from '@tanstack/react-table';
import { IconGripVertical, IconSettings2 } from '@tabler/icons-react';
import clsx from 'clsx';
import React, { useState } from 'react';
import { Button, Checkbox, Dialog } from '@/components/ui';

export interface ColumnSettingsProps<TData = unknown> {
  table: TanStackTableType<TData>;
  className?: string;
}

export function ColumnSettings<TData = unknown>({ table, className }: ColumnSettingsProps<TData>) {
  const [open, setOpen] = useState(false);
  const [draggedColumnId, setDraggedColumnId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);

  const allColumns = table.getAllLeafColumns();

  const handleToggleVisibility = (columnId: string, isVisible: boolean) => {
    table.getColumn(columnId)?.toggleVisibility(isVisible);
  };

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
      const allColumnIds = currentOrder.length > 0 ? currentOrder : allColumns.map((col) => col.id);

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

  const handleResetOrder = () => {
    table.resetColumnOrder();
  };

  const handleShowAll = () => {
    allColumns.forEach((column) => {
      column.toggleVisibility(true);
    });
  };

  const handleHideAll = () => {
    allColumns.forEach((column) => {
      column.toggleVisibility(false);
    });
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button
          variant='ghost'
          size='small'
          className={clsx('tanstack-table__column-settings-button', className)}
          startIcon={<IconSettings2 size={16} />}
        >
          Columns
        </Button>
      </Dialog.Trigger>
      <Dialog.Content size='medium' className='tanstack-table__column-settings-dialog'>
        <Dialog.Title>Column Settings</Dialog.Title>
        <Dialog.Description>Manage column visibility and order</Dialog.Description>

        <div className='tanstack-table__column-settings-actions'>
          <Button variant='ghost' size='xsmall' onClick={handleShowAll}>
            Show All
          </Button>
          <Button variant='ghost' size='xsmall' onClick={handleHideAll}>
            Hide All
          </Button>
          <Button variant='ghost' size='xsmall' onClick={handleResetOrder}>
            Reset Order
          </Button>
        </div>

        <div className='tanstack-table__column-settings-list'>
          {allColumns.map((column) => {
            const isVisible = column.getIsVisible();
            const isDragging = draggedColumnId === column.id;
            const isDragOver = dragOverColumnId === column.id;
            const header =
              typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id;

            return (
              <div
                key={column.id}
                className={clsx('tanstack-table__column-settings-item', {
                  'tanstack-table__column-settings-item_dragging': isDragging,
                  'tanstack-table__column-settings-item_drag-over': isDragOver,
                })}
                draggable
                onDragStart={(e) => handleDragStart(e, column.id)}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, column.id)}
                onDragEnd={handleDragEnd}
              >
                <div className='tanstack-table__column-settings-item-drag-handle'>
                  <IconGripVertical size={14} />
                </div>
                <Checkbox
                  checked={isVisible}
                  onCheckedChange={(checked) => handleToggleVisibility(column.id, Boolean(checked))}
                  className='tanstack-table__column-settings-item-checkbox'
                />
                <span className='tanstack-table__column-settings-item-label'>{header}</span>
              </div>
            );
          })}
        </div>

        <div className='tanstack-table__column-settings-footer'>
          <Dialog.Close>
            <Button variant='solid' size='small'>
              Done
            </Button>
          </Dialog.Close>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
