'use client';

import { type Cell, flexRender, type Table } from '@tanstack/react-table';
import Link from 'next/link';
import React from 'react';
import type { DataTableColumnMeta } from './types';
import type { DataCellProps } from '@/components/ui/DataCell/DataCell';
import { DataCell } from '@/components/ui/DataCell/DataCell';

interface DataTableCellRendererProps<TData> {
  cell: Cell<TData, unknown>;
  table: Table<TData>;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object';
}

function getStringProp(obj: unknown, key: string): string | undefined {
  if (!isRecord(obj)) return undefined;
  const v = obj[key];
  return typeof v === 'string' ? v : undefined;
}

function getNumberProp(obj: unknown, key: string): number | undefined {
  if (!isRecord(obj)) return undefined;
  const v = obj[key];
  return typeof v === 'number' ? v : undefined;
}

/**
 * Renders table cell with support for automatic rendering based on meta.cell.variant
 * Falls back to standard TanStack Table cell rendering if variant is not specified
 *
 * Priority:
 * 1. Skeleton data: use cell function directly (for skeleton columns)
 * 2. Variant-based rendering (if variant is specified in meta.cell.variant)
 * 3. Custom cell function (backward compatibility)
 * 4. Fallback to text rendering
 */
export function DataTableCellRenderer<TData>({
  cell,
  table: _table,
}: DataTableCellRendererProps<TData>) {
  const meta = cell.column.columnDef.meta as DataTableColumnMeta | undefined;
  const cellMeta = meta?.cell;
  const rowOriginal: unknown = cell.row.original;
  const row = rowOriginal;
  const rowRecord = isRecord(rowOriginal) ? rowOriginal : null;

  // Check if this is skeleton data (has __skeleton_id)
  const isSkeleton = Boolean(rowRecord && rowRecord.__skeleton_id !== undefined);

  // Priority 1: If this is skeleton data, use the cell function directly (skeleton cells)
  // This handles skeleton columns that have their cell function replaced with DataTableSkeletonCell
  if (isSkeleton) {
    // If column has a custom cell function (should be skeleton cell), use it
    if (cell.column.columnDef.cell && typeof cell.column.columnDef.cell === 'function') {
      return flexRender(cell.column.columnDef.cell, cell.getContext());
    }
    // Otherwise, fall through to variant-based rendering which will use skeleton
  }

  // Priority 2: If variant is specified, use automatic rendering (variant has priority over custom cell)
  if (cellMeta?.variant) {
    const value = cell.getValue();
    const accessorKey = cell.column.id;

    // Handle custom render function
    if (cellMeta.variant === 'custom' && cellMeta.render) {
      const customResult = cellMeta.render(value, row);
      // If custom render returns null, fall back to fileName variant if accessorKey suggests it
      if (customResult === null && accessorKey === 'file.name') {
        // Fall through to fileName variant handling below
      } else if (customResult !== null && customResult !== undefined) {
        // If showOnHover is enabled, wrap result in DataCell to apply hover styles
        if (cellMeta.showOnHover) {
          return (
            <DataCell
              type='custom'
              render={() => customResult}
              showOnHover={true}
              noWrapper={true}
            />
          );
        }
        return <>{customResult}</>;
      }
    }

    // Extract data based on variant type and accessorKey
    // Note: For status cells, variant will be handled separately to avoid conflicts
    const cellProps: DataCellProps = {
      value,
      format: cellMeta.format,
      // Don't set variant here for status cells - it will be handled in the status case
      variant:
        cellMeta.badgeVariant || (cellMeta.variant !== 'status' ? cellMeta.variant : undefined),
      size: cellMeta.size,
      linkSize: cellMeta.linkSize as any,
      color: (typeof cellMeta.color === 'function' ? cellMeta.color(row) : cellMeta.color) as any,
      actions: cellMeta.actions,
      src: cellMeta.src,
      alt: cellMeta.alt,
      icon: typeof cellMeta.icon === 'function' ? cellMeta.icon(row) : cellMeta.icon,
      iconSize: cellMeta.iconSize as any,
      showEmail: cellMeta.showEmail,
      disableHoverCard: cellMeta.disableHoverCard,
      avatarOnly: cellMeta.avatarOnly,
      viewMode: cellMeta.viewMode,
      precision: cellMeta.precision,
      showIcon: cellMeta.showIcon,
      truncate: cellMeta.truncate,
      showGroup: cellMeta.showGroup,
      showTime: cellMeta.showTime,
      relative: cellMeta.relative,
      serverTimezone: cellMeta.serverTimezone,
      maxVisible: cellMeta.maxVisible,
      chipSize: cellMeta.chipSize,
      chipColor: cellMeta.chipColor,
      chipVariant: cellMeta.chipVariant,
      startIcon: cellMeta.startIcon,
      endIcon: cellMeta.endIcon,
      highContrast: cellMeta.highContrast,
      badgeSize: cellMeta.badgeSize,
      actionMap: cellMeta.actionMap,
      messageType: cellMeta.messageType,
      messageMaxWidth: cellMeta.messageMaxWidth,
      entityType: (typeof cellMeta.entityType === 'function'
        ? cellMeta.entityType(row)
        : cellMeta.entityType) as any,
      status: typeof cellMeta.status === 'function' ? cellMeta.status(row) : cellMeta.status,
      label: typeof cellMeta.label === 'function' ? cellMeta.label(row) : cellMeta.label,
      compact: cellMeta.compact,
      className:
        typeof cellMeta.className === 'function'
          ? cellMeta.className(row, cell.row.index)
          : cellMeta.className,
      showOnHover: cellMeta.showOnHover,
      // Apply underlinedLink: use explicit value if set, otherwise auto-apply if href is present
      underlinedLink:
        cellMeta.underlinedLink !== undefined
          ? cellMeta.underlinedLink
          : cellMeta.href !== undefined,
      // Support render function for all variants (not just custom)
      render: cellMeta.render
        ? () => {
            const renderResult = cellMeta.render!(value, row);
            // If render returns undefined/null, use default rendering
            return renderResult !== undefined && renderResult !== null ? renderResult : undefined;
          }
        : undefined,
    };

    // Type-specific data extraction based on variant and accessorKey
    switch (cellMeta.variant) {
      case 'user': {
        // For user cell, value is the user object from accessorFn or accessorKey
        // Support function in meta.cell.user or use value from accessorFn
        let userData: DataCellProps['user'] | null = null;

        // Check if meta.cell.user is a function (for backward compatibility)
        if (cellMeta.user && typeof cellMeta.user === 'function') {
          userData = cellMeta.user(row);
        } else if (isRecord(value)) {
          // Use value from accessorFn if it's an object
          userData = value as DataCellProps['user'];
        } else {
          // Fallback: try to get from row.user or use row itself
          const rowUser = rowRecord ? rowRecord.user : undefined;
          userData = (isRecord(rowUser) ? (rowUser as DataCellProps['user']) : null) ?? null;
          if (!userData && isRecord(row)) userData = row as DataCellProps['user'];
        }

        // Always set user prop if we have userData
        if (userData) {
          cellProps.user = userData;
          // Override value to be the user object (not the string from accessorFn)
          cellProps.value = userData;
        }
        break;
      }

      case 'userName': {
        // For userName cell, similar to user cell but simpler (no hover card)
        // Support function in meta.cell.user or use value from accessorFn
        let userNameData: DataCellProps['user'] | null = null;

        // Check if meta.cell.user is a function
        if (cellMeta.user && typeof cellMeta.user === 'function') {
          userNameData = cellMeta.user(row);
        } else if (isRecord(value)) {
          // Use value from accessorFn if it's an object
          userNameData = value as DataCellProps['user'];
        } else {
          // Fallback: try to get from row.user or use row itself
          const rowUser = rowRecord ? rowRecord.user : undefined;
          userNameData = (isRecord(rowUser) ? (rowUser as DataCellProps['user']) : null) ?? null;
          if (!userNameData && isRecord(row)) userNameData = row as DataCellProps['user'];
        }

        // Set user prop if we have userNameData
        if (userNameData) {
          cellProps.user = userNameData;
          // Value should be the name string for truncate to work
          cellProps.value =
            (userNameData && typeof userNameData.name === 'string' ? userNameData.name : '') ||
            (typeof value === 'string' ? value : '') ||
            '';
        } else {
          // If no user data, use value as string (name)
          cellProps.value = typeof value === 'string' ? value : '';
        }

        // Handle avatar prop (can be function or string)
        if (cellMeta.avatar) {
          cellProps.avatar =
            typeof cellMeta.avatar === 'function' ? cellMeta.avatar(row) : cellMeta.avatar;
        }

        // Handle showAvatar flag
        if (cellMeta.showAvatar !== undefined) {
          cellProps.showAvatar = cellMeta.showAvatar;
        }
        break;
      }

      case 'fileSize':
        // For fileSize cell, value is the size in bytes
        if (typeof value === 'number') {
          cellProps.bytes = value;
        } else {
          // Fallback: try to get from row.size
          const bytes = getNumberProp(rowRecord, 'size');
          cellProps.bytes = bytes;
        }
        break;

      case 'fileName':
        // For fileName cell, value is the filename, but we need mimeType too
        // Support filename as function or string
        if (cellMeta.filename) {
          cellProps.filename =
            typeof cellMeta.filename === 'function' ? cellMeta.filename(row) : cellMeta.filename;
        } else if (typeof value === 'string') {
          cellProps.filename = value;
        } else {
          // Fallback: try to get from row.filename
          cellProps.filename = getStringProp(rowRecord, 'filename');
        }
        // Support mimeType as function or string
        if (cellMeta.mimeType) {
          cellProps.mimeType =
            typeof cellMeta.mimeType === 'function' ? cellMeta.mimeType(row) : cellMeta.mimeType;
        } else {
          // Try to get mimeType from row (support both ProcessedFile and standard formats)
          const file = rowRecord ? rowRecord.file : undefined;
          const fileType = isRecord(file) ? getStringProp(file, 'type') : undefined;
          cellProps.mimeType =
            fileType ||
            getStringProp(rowRecord, 'content_type') ||
            getStringProp(rowRecord, 'mimeType');
        }
        // Handle endSlot as function or ReactNode
        if (cellMeta.endSlot) {
          cellProps.endSlot =
            typeof cellMeta.endSlot === 'function'
              ? cellMeta.endSlot(row, cell.row.index)
              : cellMeta.endSlot;
        }
        break;

      case 'fileFormat':
        // For fileFormat cell, value should be the extension (without dot)
        // This is typically extracted via accessorFn
        if (typeof value === 'string' && value.length > 0) {
          // Value is the extension (e.g., "pdf", "csv")
          cellProps.extension = value;
        } else {
          // Fallback: extract from filename in row
          const filename = getStringProp(rowRecord, 'filename');
          if (filename && typeof filename === 'string') {
            const lastDot = filename.lastIndexOf('.');
            cellProps.extension = lastDot > 0 ? filename.substring(lastDot + 1) : undefined;
          } else {
            cellProps.extension = undefined;
          }
        }
        break;

      case 'mimeType':
        // For mimeType cell, value is the content_type
        if (typeof value === 'string') {
          cellProps.mimeType = value;
        } else {
          // Fallback: try to get from row
          cellProps.mimeType =
            getStringProp(rowRecord, 'content_type') || getStringProp(rowRecord, 'mimeType');
        }
        break;

      case 'datetime':
      case 'time':
        // For datetime/time cells, value is the date string
        // Default to relative time if not explicitly set
        if (cellProps.relative === undefined) {
          cellProps.relative = true;
        }
        cellProps.value = value;
        break;
      case 'date':
        // For date cells, value is the date string
        cellProps.value = value;
        break;

      case 'count':
        // For count cell, value is the number
        cellProps.value = value;
        break;

      case 'chips':
        // For chips cell, value should be an array of strings
        cellProps.value = value;
        break;

      case 'action':
        // For action cell, value is the action string
        cellProps.value = value;
        break;

      case 'message':
        // For message cell, value is the message string
        cellProps.value = value;
        break;

      case 'badge':
        // For badge cell, support icons
        cellProps.value = value;
        break;

      case 'status': {
        // For status cell, value is the status string from accessorFn
        // For projects: value comes from row.statusLabel || row.customStatus?.label || row.status
        // For bids: value comes from row.custom_status || row.status
        // Priority: cellMeta.status (function or value) > value from accessorFn > row.custom_status > row.status
        const explicitStatus =
          typeof cellMeta.status === 'function' ? cellMeta.status(row) : cellMeta.status;
        const rowStatus =
          explicitStatus ||
          (typeof value === 'string' ? value : undefined) ||
          getStringProp(rowRecord, 'custom_status') ||
          getStringProp(rowRecord, 'status');
        // Try to get custom status label from various possible locations
        const customStatusLabel =
          getStringProp(rowRecord, 'custom_status_label') ||
          getStringProp(rowRecord, 'statusLabel') ||
          (() => {
            const customStatus = rowRecord ? rowRecord.customStatus : undefined;
            return isRecord(customStatus) ? getStringProp(customStatus, 'label') : undefined;
          })();
        cellProps.value = rowStatus;
        cellProps.status = rowStatus;
        // Use custom_status_label as label if available (for StatusChip to display custom label)
        if (customStatusLabel) {
          cellProps.label = customStatusLabel;
        }
        // For status cells, don't pass variant from cellMeta.variant (it's the cell type, not badge variant)
        // Only pass badgeVariant if explicitly provided, otherwise let StatusChip use mapped config
        if (cellMeta.color) {
          cellProps.color = (
            typeof cellMeta.color === 'function' ? cellMeta.color(row) : cellMeta.color
          ) as any;
        }
        if (cellMeta.badgeVariant) {
          cellProps.variant = cellMeta.badgeVariant;
        } else {
          // Remove variant if it's the cell type (not a badge variant)
          // This allows StatusChip to use its mapped config
          delete cellProps.variant;
        }
        // entityType is already in cellProps from above
        break;
      }

      case 'project':
        // For project cell, value is the project name/subject
        cellProps.value = value;
        break;

      case 'languages':
        // For languages cell, value should be an array of language codes or objects
        cellProps.value = value;
        break;

      case 'filesWords':
        // For filesWords cell, value should be an object with fileCount and wordCount
        // If value is not an object, try to extract from row
        if (value && typeof value === 'object' && 'fileCount' in value && 'wordCount' in value) {
          cellProps.value = value;
        } else {
          // Fallback: try to construct from row if available
          cellProps.value = value;
        }
        break;

      case 'filesCount':
        // For filesCount cell, value is the number of files
        cellProps.value = value;
        if (cellMeta.showIcon !== undefined) {
          cellProps.showIcon = cellMeta.showIcon;
        }
        break;

      case 'wordsCount':
        // For wordsCount cell, value is the number of words
        cellProps.value = value;
        if (cellMeta.showIcon !== undefined) {
          cellProps.showIcon = cellMeta.showIcon;
        }
        break;

      case 'price':
        // For price cell, value is the price string or number
        cellProps.value = value;
        break;

      case 'email':
        // For email cell, value is the email string
        cellProps.value = value;
        break;

      case 'role':
        // For role cell, value is the role string
        cellProps.value = value;
        if (cellMeta.color && typeof cellMeta.color === 'function') {
          cellProps.color = cellMeta.color(row);
        } else if (cellMeta.color) {
          cellProps.color = cellMeta.color;
        }
        break;

      case 'priority':
        // For priority cell, value is the priority string (low, normal, high, urgent)
        cellProps.value = value;
        if (cellMeta.size) {
          cellProps.size = cellMeta.size;
        }
        break;

      case 'targetDate':
        // For targetDate cell, value is the date string or Date object
        cellProps.value = value;
        break;

      case 'organization':
        // For organization cell, value can be string or object with name property
        cellProps.value = value;
        break;

      case 'typeAndLanguage':
        // For typeAndLanguage cell, value should be the assignment object (row)
        // Pass the row as value so TypeAndLanguageCell can extract assignment data
        cellProps.value = row;
        cellProps.assignment = row;
        break;

      case 'boolean':
        // For boolean cell, value is the boolean value
        cellProps.value = value;
        if (cellMeta.icon !== undefined) {
          // Support icon as function (like color) or ReactNode
          cellProps.icon = typeof cellMeta.icon === 'function' ? cellMeta.icon(row) : cellMeta.icon;
        }
        break;

      default:
        // For other types (text, number, boolean, badge, etc.), just pass the value
        cellProps.value = value;
    }

    // Handle click handler (for modals or other actions without navigation)
    const handleClick = (e: React.MouseEvent) => {
      if (cellMeta.onLinkClick) {
        cellMeta.onLinkClick(e, row);
      }
      // Stop propagation to prevent row click handler from firing
      e.stopPropagation();
    };

    // If onLinkClick is specified without href, pass onClick to cellProps
    // This allows cells (like IdCell, FileNameCell, ProjectCell) to handle click only on text, not entire cell
    // Use cellMeta.underlinedLink to check original config value
    if (
      cellMeta.onLinkClick &&
      !cellMeta.href &&
      (cellMeta.underlinedLink || cellProps.underlinedLink)
    ) {
      cellProps.onClick = handleClick;
    }

    // Use DataCell for standard variants
    const cellContent = <DataCell type={cellMeta.variant} {...cellProps} />;

    // Wrap in link if href is specified
    if (cellMeta.href) {
      const href = typeof cellMeta.href === 'function' ? cellMeta.href(row) : cellMeta.href;
      const asLink = cellMeta.asLink || 'next';
      const linkClassName = cellMeta.linkClassName;

      if (asLink === 'next') {
        return (
          <Link
            href={href}
            className={linkClassName}
            onClick={handleClick}
            style={{ display: 'block', minWidth: 0, width: '100%' }}
          >
            {cellContent}
          </Link>
        );
      } else {
        return (
          <a
            href={href}
            className={linkClassName}
            target={cellMeta.target}
            rel={cellMeta.target === '_blank' ? 'noopener noreferrer' : undefined}
            onClick={handleClick}
            style={{ display: 'block', minWidth: 0, width: '100%' }}
          >
            {cellContent}
          </a>
        );
      }
    }

    return cellContent;
  }

  // Priority 3: Check if custom cell function returns a value (backward compatibility)
  // Only used if variant is not specified
  if (cell.column.columnDef.cell && typeof cell.column.columnDef.cell === 'function') {
    const customCellResult = flexRender(cell.column.columnDef.cell, cell.getContext());
    // If custom cell returns a valid value, use it
    if (customCellResult !== null && customCellResult !== undefined) {
      // Wrap in link if href is specified (for custom cells)
      if (cellMeta?.href) {
        const href = typeof cellMeta.href === 'function' ? cellMeta.href(row) : cellMeta.href;
        const asLink = cellMeta.asLink || 'next';
        const linkClassName = cellMeta.linkClassName;

        const handleLinkClick = (e: React.MouseEvent) => {
          if (cellMeta.onLinkClick) {
            cellMeta.onLinkClick(e, row);
          }
          e.stopPropagation();
        };

        if (asLink === 'next') {
          return (
            <Link
              href={href}
              className={linkClassName}
              onClick={handleLinkClick}
              style={{ display: 'contents' }}
            >
              {customCellResult}
            </Link>
          );
        } else {
          return (
            <a
              href={href}
              className={linkClassName}
              target={cellMeta.target}
              rel={cellMeta.target === '_blank' ? 'noopener noreferrer' : undefined}
              onClick={handleLinkClick}
              style={{ display: 'contents' }}
            >
              {customCellResult}
            </a>
          );
        }
      }
      return customCellResult;
    }
  }

  // Priority 4: Fallback - render value as text
  const value = cell.getValue();
  const fallbackContent = <DataCell type='text' value={value} />;

  // Wrap in link if href is specified (for fallback cells)
  if (cellMeta?.href) {
    const href = typeof cellMeta.href === 'function' ? cellMeta.href(row) : cellMeta.href;
    const asLink = cellMeta.asLink || 'next';
    const linkClassName = cellMeta.linkClassName;

    const handleLinkClick = (e: React.MouseEvent) => {
      if (cellMeta.onLinkClick) {
        cellMeta.onLinkClick(e, row);
      }
      e.stopPropagation();
    };

    if (asLink === 'next') {
      return (
        <Link
          href={href}
          className={linkClassName}
          onClick={handleLinkClick}
          style={{ display: 'contents' }}
        >
          {fallbackContent}
        </Link>
      );
    } else {
      return (
        <a
          href={href}
          className={linkClassName}
          target={cellMeta.target}
          rel={cellMeta.target === '_blank' ? 'noopener noreferrer' : undefined}
          onClick={handleLinkClick}
          style={{ display: 'contents' }}
        >
          {fallbackContent}
        </a>
      );
    }
  }

  return fallbackContent;
}
