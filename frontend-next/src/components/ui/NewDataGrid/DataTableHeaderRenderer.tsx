'use client';

import { flexRender, type Header } from '@tanstack/react-table';
import React from 'react';
import { DataTableColumnHeader } from './DataTableColumnHeader';
import type { DataTableColumnMeta, DataTableHeaderConfig } from './types';

interface DataTableHeaderRendererProps<TData> {
  header: Header<TData, unknown>;
  pinnedColumns?: Record<string, 'left' | 'right'>;
  onPinChange?: (columnId: string, pinned: 'left' | 'right' | null) => void;
}

/**
 * Renders table header with support for three levels of complexity:
 * 1. Simple string - automatically wrapped in DataTableColumnHeader
 * 2. Header config object - wrapped with options
 * 3. Custom function/component - used as-is for full control
 */
export function DataTableHeaderRenderer<TData>({
  header,
  pinnedColumns = {},
  onPinChange,
}: DataTableHeaderRendererProps<TData>) {
  const columnDef = header.column.columnDef;
  const meta = columnDef.meta as DataTableColumnMeta | undefined;
  const headerMeta = meta?.header;

  // Check if column can be sorted based on column definition
  // This takes precedence over header config to ensure consistency
  const columnCanSort = header.column.getCanSort();

  // Get current pinned state (from state or meta)
  const currentPinned = pinnedColumns[header.column.id] || meta?.pinned || null;
  // canPin defaults to true to enable pinning functionality for all columns
  const canPin = headerMeta?.canPin ?? true;

  // Case 1: Header is a string - automatically wrap in DataTableColumnHeader
  if (typeof columnDef.header === 'string') {
    return (
      <DataTableColumnHeader
        column={header.column}
        title={columnDef.header}
        canSort={columnCanSort && (headerMeta?.canSort ?? true)}
        canHide={headerMeta?.canHide ?? true}
        canPin={canPin}
        currentPinned={currentPinned}
        onPinChange={onPinChange}
        infoSlot={headerMeta?.infoSlot}
        textAlign={headerMeta?.textAlign}
        contentAlign={headerMeta?.contentAlign}
      />
    );
  }

  // Case 2: Header is a config object - wrap with options
  if (
    columnDef.header &&
    typeof columnDef.header === 'object' &&
    !React.isValidElement(columnDef.header) &&
    'title' in columnDef.header
  ) {
    const headerConfig = columnDef.header as DataTableHeaderConfig;
    // If column cannot be sorted (enableSorting: false), canSort must be false
    // Otherwise, use config value or default to true
    const canSort = columnCanSort ? (headerConfig.canSort ?? headerMeta?.canSort ?? true) : false;
    // canPin: use config value, then headerMeta, then default to true
    const configCanPin = headerConfig.canPin ?? headerMeta?.canPin ?? true;
    return (
      <DataTableColumnHeader
        column={header.column}
        title={headerConfig.title}
        canSort={canSort}
        canHide={headerConfig.canHide ?? headerMeta?.canHide ?? true}
        canPin={configCanPin}
        currentPinned={currentPinned}
        onPinChange={onPinChange}
        infoSlot={headerConfig.infoSlot ?? headerMeta?.infoSlot}
        textAlign={headerConfig.textAlign ?? headerMeta?.textAlign}
        contentAlign={headerConfig.contentAlign ?? headerMeta?.contentAlign}
      />
    );
  }

  // Case 3: Header is a function or custom component - use as-is (backward compatibility)
  return flexRender(columnDef.header, header.getContext());
}
