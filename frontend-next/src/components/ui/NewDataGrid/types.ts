'use client';

import type {
  ColumnDef,
  ColumnFiltersState,
  ColumnMeta,
  Row as TanStackRow,
  SortingState,
} from '@tanstack/react-table';
import React from 'react';
import type { DataCellType } from '@/components/ui/DataCell/DataCell';
import type { EntityType } from '@/components/ui/StatusChip/config';

export interface DataTableHeaderMeta {
  canSort?: boolean;
  canHide?: boolean;
  canPin?: boolean;
  hideHeader?: boolean; // Hide header completely (useful for system columns like actions)
  infoSlot?: React.ReactNode;
  textAlign?: 'left' | 'center' | 'right';
  contentAlign?: 'left' | 'center' | 'right';
}

export interface DataTableHeaderConfig {
  title: string | React.ReactNode;
  canSort?: boolean;
  canHide?: boolean;
  canPin?: boolean;
  hideHeader?: boolean; // Hide header completely (useful for system columns like actions)
  infoSlot?: React.ReactNode;
  textAlign?: 'left' | 'center' | 'right';
  contentAlign?: 'left' | 'center' | 'right';
}

export type DataTableCellVariant = DataCellType;

// -----------------------------
// Rule Builder filtering (V1)
// -----------------------------

export type RuleFilterFieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'datetime'
  | 'boolean'
  | 'status'
  | 'user'
  | 'project'
  | 'enum'
  | 'tags';

export type RuleFilterOperator =
  | 'eq'
  | 'neq'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'ends_with'
  | 'in'
  | 'not_in'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'between'
  | 'is_empty'
  | 'is_not_empty'
  | 'is_true'
  | 'is_false'
  | 'before'
  | 'after'
  | 'on';

export interface RuleFilterRule {
  id: string;
  fieldId: string;
  operator: RuleFilterOperator;
  value?: unknown;
}

export interface RuleFilterStateV1 {
  version: 1;
  rules: RuleFilterRule[];
}

export interface DataTableRuleFilterMeta<Row = unknown> {
  type: RuleFilterFieldType;
  /**
   * Default: true
   * If false - the column is excluded from the Rule Builder field selector.
   */
  filterable?: boolean;
  /**
   * Hidden in table view, but available in Rule Builder field selector.
   * NOTE: Such columns must be excluded from column visibility UI.
   */
  hidden?: boolean;
  /**
   * Options for enum/status/tags fields (used for select / multi-select).
   */
  options?: Array<{ value: string; label: string }>;
  /**
   * Accessor override for filtering (default: ColumnDef.accessorFn/accessorKey).
   */
  accessor?: (row: Row) => unknown;
  /**
   * Normalize extracted value for filtering.
   */
  normalizeForFilter?: (value: unknown, row: Row) => unknown;
  /**
   * For entity fields (user/project) - stable identifier key used for comparison.
   * Default: 'id'
   */
  entityIdKey?: string;
}

export interface DataTableCellMeta<Row = unknown> {
  variant: DataTableCellVariant;
  // Common options
  format?: string; // for dates, numbers
  badgeVariant?: string; // for badges (to avoid conflict with variant)
  size?: 'small' | 'medium' | 'large';
  /**
   * Icon size hint passed through to DataCell variants that support it
   * (e.g. fileName / user avatarOnly / icon / avatar).
   *
   * Note: In practice we also pass text-size-like values (e.g. '2xsmall') used by FileFormatIcon.
   */
  iconSize?: string | number;
  color?: string | ((row: Row) => string);
  className?: string | ((row: Row, rowIndex?: number) => string);
  // Type-specific options
  showEmail?: boolean; // for user
  disableHoverCard?: boolean; // for user
  avatarOnly?: boolean; // for user
  viewMode?: 'compact' | 'full'; // for user
  user?:
    | {
        id: string | number;
        first_name?: string;
        last_name?: string;
        name?: string;
        email?: string;
        avatar?: string;
        photo_url?: string;
      }
    | ((row: Row) => {
        id: string | number;
        first_name?: string;
        last_name?: string;
        name?: string;
        email?: string;
        avatar?: string;
        photo_url?: string;
      }); // for user cell and userName cell - user object or function to get user object
  avatar?: string | ((row: Row) => string); // for userName cell - direct avatar URL
  showAvatar?: boolean; // for userName cell - flag to show avatar
  showIcon?: boolean; // for fileName
  truncate?: boolean; // for fileName, text
  filename?: string | ((row: Row) => string | undefined); // for fileName cell - filename or function to get filename
  mimeType?: string | ((row: Row) => string | undefined); // for fileName, mimeType cells - mime type or function to get mime type
  endSlot?: React.ReactNode | ((row: Row, rowIndex?: number) => React.ReactNode); // for fileName
  compact?: boolean; // for fileName (render as badges)
  precision?: number; // for fileSize, number
  showGroup?: boolean; // for mimeType
  relative?: boolean; // for datetime, time
  showTime?: boolean; // for datetime, time
  serverTimezone?: string; // for datetime, time (default: America/New_York)
  extension?: string; // for fileFormat (if not extracted from filename)
  // For chips type
  maxVisible?: number; // maximum number of visible chips (default: 2)
  chipSize?: 'xsmall' | 'small' | 'medium'; // size of chips
  chipColor?: string; // color of chips
  chipVariant?: string; // variant of chips
  // For badge type
  startIcon?: React.ReactNode; // start icon for badge
  endIcon?: React.ReactNode; // end icon for badge
  highContrast?: boolean; // high contrast for badge
  badgeSize?: 'xsmall' | 'small' | 'medium' | 'large'; // badge/status size
  // For status type
  entityType?: EntityType | ((row: Row) => EntityType); // entity type for status mapping
  status?: string | ((row: Row) => string); // explicit status value (if different from value)
  label?: string | ((row: Row) => string); // custom label override for status
  // For action type
  actionMap?: Record<
    string,
    {
      color?: string;
      icon?: React.ReactNode;
      label?: string;
    }
  >;
  // For message type
  messageType?: 'error' | 'warning' | 'success' | 'info' | 'default'; // message type
  messageMaxWidth?: string; // max width for message
  // For custom type
  render?: (value: unknown, row: Row) => React.ReactNode;
  // Custom skeleton component for custom cells (or to override default skeleton)
  skeleton?: React.ComponentType<Record<string, unknown>> | React.ReactNode;
  // Props to pass to skeleton component (e.g., { size: 'small' } for ActionButtonCellSkeleton)
  skeletonProps?: Record<string, unknown>;
  // Additional props passed to DataCell
  actions?: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  }>;
  src?: string; // for avatar
  alt?: string; // for avatar
  icon?: React.ReactNode | ((row: Row) => React.ReactNode); // for icon cell and boolean cell
  // Content alignment for Grid
  contentAlign?: 'left' | 'center' | 'right';
  // Link support - make cell content a link
  href?: string | ((row: Row) => string); // URL for link (supports dynamic values via function)
  asLink?: 'next' | 'anchor'; // Link type (Next.js Link or anchor tag)
  target?: string; // For external links (e.g., '_blank')
  linkClassName?: string; // Additional classes for link wrapper
  linkSize?: string; // forwarded to DataCell (some cells render internal Link)
  onLinkClick?: (e: React.MouseEvent, row: Row) => void; // Link click handler
  // Show cell content only on row hover
  showOnHover?: boolean;
  // Add dotted underline decoration for link cells
  underlinedLink?: boolean;
}

export interface DataTableColumnMeta extends ColumnMeta<unknown, unknown> {
  systemColumn?: boolean;
  required?: boolean;
  /**
   * Rule Builder filtering configuration (V1).
   * Filtering must rely on accessor/normalizeForFilter, not on DataCell rendering.
   */
  filter?: DataTableRuleFilterMeta<unknown>;
  /**
   * If true, the column is hidden by default for new users.
   * The user can still enable it via the column visibility UI.
   */
  defaultHidden?: boolean;
  // Legacy width system (for backward compatibility)
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  // New width system (supports pixels and CSS units)
  minSize?: number | string; // minimum width (pixels or CSS value like '1fr', 'auto', 'min-content')
  maxSize?: number | string; // maximum width (pixels or CSS value like '1fr', 'auto', 'min-content')
  size?: number | string; // explicit width (pixels, CSS value like '1fr', or 'auto' for auto-layout)
  // Column resizing
  enableResizing?: boolean; // Enable/disable column resizing (default: true)
  // Pinned columns support
  pinned?: 'left' | 'right'; // Pin column to left or right side
  // Content alignment for Grid (applies to entire column if not specified in cell/header)
  contentAlign?: 'left' | 'center' | 'right';
  // Header configuration
  header?: DataTableHeaderMeta;
  // Cell configuration
  cell?: DataTableCellMeta<unknown>;
  // Cell wrapper className (applied to Table.Cell, not DataCell)
  cellClassName?: string | ((row: unknown, rowIndex?: number) => string);
}

export interface DataTableProps<TData, TValue> {
  data: TData[];
  columns: ColumnDef<TData, TValue>[];
  /**
   * Opt-in for row-level click handling in table view.
   * Default: false (navigation should be done via explicit links/buttons in cells).
   */
  enableRowClick?: boolean;
  /**
   * Rendering mode:
   * - 'table' (default): render the built-in table layout
   * - 'custom': render items via renderItem while keeping the same data-engine (filters/sort/pagination)
   */
  view?: 'table' | 'custom';
  /**
   * Custom renderer for view='custom'.
   * Receives both the original row data and the TanStack row object for advanced use-cases.
   */
  renderItem?: (ctx: {
    row: TData;
    rowIndex: number;
    tableRow: TanStackRow<TData>;
  }) => React.ReactNode;
  /**
   * Container styling for view='custom'.
   */
  itemsContainerClassName?: string;
  itemsContainerStyle?: React.CSSProperties;
  /**
   * Optional loading content override for view='custom' (e.g., cards skeleton).
   * If not provided, the default table loading fallback remains.
   */
  customLoadingContent?: React.ReactNode;
  /**
   * Persist per-table user preferences in localStorage.
   * If not provided, NewDataGrid behaves as before (no per-table persistence).
   */
  preferences?: {
    key: string;
    version?: number;
  };
  pagination?: {
    pageIndex?: number;
    pageSize: number;
    pageCount?: number;
    totalCount?: number;
    loadedCount?: number; // For Load More - actual number of loaded items
    onPaginationChange?: (
      updater:
        | { pageIndex: number; pageSize: number }
        | ((prev: { pageIndex: number; pageSize: number }) => {
            pageIndex: number;
            pageSize: number;
          }),
    ) => void;
    // For Load More pagination
    hasNextPage?: boolean;
    isFetchingNextPage?: boolean;
    onLoadMore?: () => void;
    autoLoad?: boolean; // Enable automatic loading when scrolling to Load More button
    onAutoLoadChange?: (autoLoad: boolean) => void; // Callback when autoLoad setting changes
    pageSizeOptions?: number[]; // Options for page size selector in Load More mode
    onPageSizeChange?: (pageSize: number) => void; // Callback when page size changes in Load More mode
  };
  paginationType?: 'standard' | 'load-more';
  sorting?: {
    state: SortingState;
    onSortingChange?: (sorting: SortingState) => void;
  };
  filtering?: {
    columnFilters: ColumnFiltersState;
    globalFilter: string;
    onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
    onGlobalFilterChange?: (filter: string) => void;
  };
  /**
   * Rule Builder filtering (V1).
   * When provided, NewDataGrid applies these rules on the frontend before rendering.
   */
  ruleFiltering?: {
    state: RuleFilterStateV1;
    onChange: (state: RuleFilterStateV1) => void;
  };
  columnVisibility?: {
    state: Record<string, boolean>;
    onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  };
  rowSelection?: {
    state: Record<string, boolean>;
    onRowSelectionChange?: (selection: Record<string, boolean>) => void;
  };
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  customEmptyContent?: React.ReactNode;
  className?: string;
  showSkeletonOnLoading?: boolean;
  skeletonRows?: number;
  customSkeletonCell?: (columnId: string, meta?: DataTableColumnMeta) => React.ReactNode;
  enableSorting?: boolean;
  enableFiltering?: boolean;
  enablePagination?: boolean;
  enableColumnVisibility?: boolean;
  enableRowSelection?: boolean;
  manualPagination?: boolean;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  searchPlaceholder?: string;
  pageSizeOptions?: number[];
  rowActions?: unknown;
  onRowClick?: (row: TData) => void;
  getRowId?: (row: TData) => string;
  getRowClassName?: (row: TData, rowIndex: number) => string; // Custom className for table row
  toolbarLeftSlot?: React.ReactNode;
  toolbarCenterSlot?: React.ReactNode;
  toolbarRightSlot?: React.ReactNode;
  toolbarBottomSlot?: React.ReactNode;
  /**
   * Sorting dropdown UI (useful for view='custom' where there is no header click sorting).
   * When enabled, consumer provides available sorting column ids + labels.
   */
  sortingDropdown?: {
    enabled: boolean;
    options: Array<{ id: string; label: string }>;
    allowDirection?: boolean;
  };
  withDividers?: boolean;
  beforeSlot?: React.ReactNode;
  afterSlot?: React.ReactNode;
  style?: React.CSSProperties;
  enableVirtualization?: boolean; // Enable row virtualization for large datasets
  virtualizationThreshold?: number; // Auto-enable virtualization when row count exceeds this (default: 100)
  noScrollArea?: boolean; // Disable ScrollArea wrapper in Table.Root (automatically enabled when virtualization is active)
  stickyHeader?: boolean; // Enable sticky header behavior (default: true)
  scrollMode?: 'container' | 'table'; // 'container' = scroll in parent (old behavior), 'table' = scroll inside table with sticky header (default: 'table')
  showStickedDividers?: boolean; // Show border and margin dividers for sticky header/footer. If undefined, dividers are shown for 'container' scrollMode and hidden for 'table' scrollMode
  size?: 'small' | 'medium' | 'large'; // Table size
}
