'use client';

import { IconFileSearch } from '@tabler/icons-react';
import {
  type ColumnFiltersState,
  type ColumnOrderState,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type RowSelectionState,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DataTableSkeletonCell } from './DataTableSkeletonCell';
import { NewDataGridView } from './_components/NewDataGridView';
import { useDataGridPreferences } from './hooks/useDataGridPreferences';
import { useRuleFilterPersistence } from './hooks/useRuleFilterPersistence';
import { RuleBuilderFilterV1 } from './ruleFiltering/RuleBuilderFilterV1';
import { RuleFilterChipsV1 } from './ruleFiltering/RuleFilterChipsV1';
import type { RuleFilterFieldDef } from './ruleFiltering/adapter';
import { buildRuleFilterFieldsFromColumns } from './ruleFiltering/adapter';
import { applyRuleFilterStateV1 } from './ruleFiltering/engine';
import type {
  DataTableColumnMeta,
  DataTableProps,
  RuleFilterRule,
  RuleFilterStateV1,
} from './types';
import { EmptyContent, Loader } from '@/components/ui';
import { getStatusConfig } from '@/components/ui/StatusChip/config';
import { LANGUAGES } from '@/config/iso/languages';
import { useTablePageSize } from '@/hooks/useTablePageSize';

export function NewDataGrid<TData, TValue>({
  data,
  columns,
  enableRowClick = false,
  view = 'table',
  renderItem,
  itemsContainerClassName,
  itemsContainerStyle,
  customLoadingContent,
  preferences,
  pagination,
  loading = false,
  emptyMessage = 'No data available',
  emptyIcon = <IconFileSearch />,
  customEmptyContent,
  className,
  enableSorting = true,
  enableFiltering = true,
  enablePagination = true,
  enableColumnVisibility = true,
  enableRowSelection = false,
  manualPagination = false,
  paginationType = 'standard',
  searchPlaceholder = 'Search...',
  pageSizeOptions = [10, 20, 30, 40, 50],
  getRowId,
  onRowClick,
  getRowClassName,
  showSkeletonOnLoading = true,
  skeletonRows,
  customSkeletonCell,
  toolbarLeftSlot,
  toolbarCenterSlot,
  toolbarRightSlot,
  toolbarBottomSlot,
  sortingDropdown,
  withDividers,
  beforeSlot,
  afterSlot,
  enableVirtualization,
  virtualizationThreshold = 100,
  noScrollArea,
  stickyHeader = true,
  scrollMode = 'container',
  showStickedDividers,
  ruleFiltering,
  style,
  size = 'medium',
  ...props
}: DataTableProps<TData, TValue>) {
  const isRecord = useCallback((value: unknown): value is Record<string, unknown> => {
    return value !== null && typeof value === 'object';
  }, []);
  const persistedRuleFilter = useRuleFilterPersistence({
    key: preferences?.key,
    version: 1,
  });

  const effectiveRuleFiltering = useMemo(() => {
    if (ruleFiltering) return ruleFiltering;
    if (!preferences?.key) return undefined;
    return {
      state: persistedRuleFilter.state,
      onChange: (next: typeof persistedRuleFilter.state) => persistedRuleFilter.setState(next),
    };
  }, [ruleFiltering, preferences?.key, persistedRuleFilter.state, persistedRuleFilter.setState]);
  // Global page size management with localStorage
  const { pageSize: globalPageSize, setPageSize: setGlobalPageSize } = useTablePageSize(
    pagination?.pageSize || 10,
  );

  // Internal state management
  const [sortingState, setSortingState] = useState<SortingState>([]);
  const [columnFiltersState, setColumnFiltersState] = useState<ColumnFiltersState>([]);
  const [globalFilterState, setGlobalFilterState] = useState<string>('');
  const [columnVisibilityState, setColumnVisibilityState] = useState<VisibilityState>(() => {
    // Initialize with default hidden columns (meta.defaultHidden)
    const initial: VisibilityState = {};
    columns.forEach((col) => {
      const columnId =
        ('id' in col && typeof col.id === 'string' && col.id) ||
        ('accessorKey' in col && typeof col.accessorKey === 'string' && col.accessorKey) ||
        undefined;
      if (!columnId) return;
      const meta = col.meta as DataTableColumnMeta | undefined;
      if (meta?.defaultHidden) {
        initial[columnId] = false;
      }
      if (meta?.filter?.hidden) {
        initial[columnId] = false;
      }
    });
    return initial;
  });
  const [rowSelectionState, setRowSelectionState] = useState<RowSelectionState>({});
  const [paginationState, setPaginationState] = useState({
    pageIndex: pagination?.pageIndex || 0,
    pageSize: pagination?.pageSize || globalPageSize,
  });

  // Column sizing state for resizable columns
  const [columnSizing, setColumnSizing] = useState<Record<string, number>>({});

  // Column order state for reordering
  const [columnOrderState, setColumnOrderState] = useState<ColumnOrderState>([]);

  // Pinned columns state for dynamic pinning
  const [pinnedColumns, setPinnedColumns] = useState<Record<string, 'left' | 'right'>>(() => {
    // Initialize from meta.pinned in column definitions
    const initial: Record<string, 'left' | 'right'> = {};
    columns.forEach((col) => {
      const meta = col.meta as DataTableColumnMeta | undefined;
      if (meta?.pinned) {
        const columnId =
          ('id' in col && typeof col.id === 'string' && col.id) ||
          ('accessorKey' in col && typeof col.accessorKey === 'string' && col.accessorKey) ||
          undefined;
        if (columnId) {
          initial[columnId] = meta.pinned;
        }
      }
    });
    return initial;
  });

  // Handle pin change callback
  const handlePinChange = useCallback((columnId: string, pinned: 'left' | 'right' | null) => {
    setPinnedColumns((prev) => {
      if (pinned === null) {
        const { [columnId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [columnId]: pinned };
    });
  }, []);

  // Per-table preferences persistence (localStorage)
  const preferencesApi = useDataGridPreferences({
    preferences,
    columns,
    pageSizeOptions,
    paginationType,
    state: {
      sorting: sortingState,
      columnVisibility: columnVisibilityState,
      columnOrder: columnOrderState,
      columnSizing,
      pinnedColumns,
      pageSize: paginationState.pageSize,
    },
    setState: {
      setSorting: setSortingState,
      setColumnVisibility: setColumnVisibilityState,
      setColumnOrder: setColumnOrderState,
      setColumnSizing,
      setPinnedColumns,
      setPageSize: (nextPageSize: number) => {
        setPaginationState((prev) => ({
          ...prev,
          pageSize: nextPageSize,
          pageIndex: 0,
        }));
      },
    },
  });

  // Base (real) data - never includes skeleton rows
  const realData = useMemo(() => {
    return Array.isArray(data) ? data : [];
  }, [data]);

  // Build rule-filter fields from column definitions (includes hidden filter fields)
  const ruleFilterFields = useMemo(() => {
    if (!effectiveRuleFiltering) return [];
    return buildRuleFilterFieldsFromColumns(columns);
  }, [columns, effectiveRuleFiltering]);

  const getLanguageOptionLabel = useCallback((codeRaw: string): string => {
    const code = String(codeRaw).trim();
    if (!code) return '';

    const base = code.split(/[-_]/)[0]?.toLowerCase() || code.toLowerCase();
    const map = LANGUAGES as Record<string, string>;
    const isoName = map[code] || map[base];
    return isoName ? `${isoName} (${code})` : code;
  }, []);

  const extractLanguageCodeFromUnknown = useCallback((value: unknown): string => {
    if (value == null) return '';
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number') return String(value);
    if (typeof value !== 'object') return '';

    const v = value as Record<string, unknown>;
    const raw =
      v.code ?? v.id ?? v.value ?? v.locale ?? v.locale_id ?? v.language ?? v.lang ?? v.key;

    if (typeof raw === 'string') return raw.trim();
    if (typeof raw === 'number') return String(raw);
    return '';
  }, []);

  const extractLanguageLabelFromUnknown = useCallback(
    (value: unknown, fallbackCode: string) => {
      if (value && typeof value === 'object') {
        const v = value as Record<string, unknown>;
        const name = v.name ?? v.label ?? v.title ?? v.text ?? v.display;
        if (typeof name === 'string' && name.trim()) {
          return `${name.trim()} (${fallbackCode})`;
        }
      }
      return getLanguageOptionLabel(fallbackCode);
    },
    [getLanguageOptionLabel],
  );

  // Auto-generate select options for status/tags fields when not provided via meta.filter.options
  const ruleFilterFieldsWithOptions = useMemo(() => {
    if (!effectiveRuleFiltering) return ruleFilterFields;
    if (ruleFilterFields.length === 0) return ruleFilterFields;
    if (!Array.isArray(realData) || realData.length === 0) return ruleFilterFields;

    return ruleFilterFields.map((field) => {
      if (Array.isArray(field.options) && field.options.length > 0) return field;

      // Status options from data (label via StatusChip config)
      if (field.type === 'status') {
        const set = new Set<string>();
        realData.forEach((row) => {
          const v = field.accessor(row);
          const s =
            typeof v === 'string'
              ? v.trim()
              : typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint'
                ? String(v).trim()
                : '';
          if (s) set.add(s);
        });
        const values = Array.from(set).sort((a, b) => a.localeCompare(b));
        const options = values.map((v) => {
          const cfg = getStatusConfig(v, field.statusEntityType);
          return { value: v, label: cfg.label ?? v };
        });
        return { ...field, options };
      }

      // Tags/languages options from data (e.g. Project.translate: string[])
      if (field.type === 'tags') {
        const set = new Set<string>();
        const labelByValue = new Map<string, string>();
        realData.forEach((row) => {
          const v = field.accessor(row);
          const arr = Array.isArray(v) ? v : v == null ? [] : [v];
          arr.forEach((item) => {
            if (field.uiKind === 'language') {
              const code = extractLanguageCodeFromUnknown(item);
              if (!code) return;
              set.add(code);
              if (!labelByValue.has(code)) {
                labelByValue.set(code, extractLanguageLabelFromUnknown(item, code));
              }
              return;
            }

            const s =
              typeof item === 'string'
                ? item.trim()
                : typeof item === 'number' || typeof item === 'boolean' || typeof item === 'bigint'
                  ? String(item).trim()
                  : '';
            if (s) set.add(s);
          });
        });
        const values = Array.from(set).sort((a, b) => a.localeCompare(b));
        const options = values.map((v) => {
          if (field.uiKind === 'language') {
            return { value: v, label: labelByValue.get(v) ?? getLanguageOptionLabel(v) };
          }
          return { value: v, label: v };
        });
        return { ...field, options };
      }

      return field;
    });
  }, [
    effectiveRuleFiltering,
    ruleFilterFields,
    realData,
    getLanguageOptionLabel,
    extractLanguageCodeFromUnknown,
    extractLanguageLabelFromUnknown,
  ]);

  const ruleFilterFieldsById = useMemo(() => {
    return new Map<string, RuleFilterFieldDef<TData>>(
      ruleFilterFieldsWithOptions.map((f) => [f.id, f]),
    );
  }, [ruleFilterFieldsWithOptions]);

  const sanitizeRuleFilterState = useCallback(
    (state: RuleFilterStateV1): RuleFilterStateV1 => {
      if (!state || !Array.isArray(state.rules)) return state;

      const sanitizeLanguageCode = (raw: unknown): string => {
        const code = extractLanguageCodeFromUnknown(raw);
        if (!code) return '';
        if (code === '[object Object]') return '';
        return code;
      };

      return {
        ...state,
        rules: state.rules.map((rule: RuleFilterRule) => {
          const field = ruleFilterFieldsById.get(rule.fieldId);
          if (!field || field.uiKind !== 'language' || field.type !== 'tags') return rule;

          // Language rules must store ONLY codes (string / string[])
          if (rule.operator === 'in' || rule.operator === 'not_in') {
            const list = Array.isArray(rule.value) ? rule.value : [];
            const next = list.map(sanitizeLanguageCode).filter(Boolean);
            return { ...rule, value: next };
          }

          const next = sanitizeLanguageCode(rule.value);
          return { ...rule, value: next };
        }),
      };
    },
    [extractLanguageCodeFromUnknown, ruleFilterFieldsById],
  );

  const sanitizedRuleFilterState = useMemo(() => {
    if (!effectiveRuleFiltering) return undefined;
    return sanitizeRuleFilterState(effectiveRuleFiltering.state);
  }, [effectiveRuleFiltering, sanitizeRuleFilterState]);

  const effectiveRuleFilteringSanitized = useMemo(() => {
    if (!effectiveRuleFiltering || !sanitizedRuleFilterState) return effectiveRuleFiltering;
    return {
      state: sanitizedRuleFilterState,
      onChange: (next: RuleFilterStateV1) =>
        effectiveRuleFiltering.onChange(sanitizeRuleFilterState(next)),
    };
  }, [effectiveRuleFiltering, sanitizedRuleFilterState, sanitizeRuleFilterState]);

  // Enforce hidden filter columns to stay hidden in the table view
  const hiddenFilterColumnIds = useMemo(() => {
    const ids: string[] = [];
    columns.forEach((col) => {
      const id =
        ('id' in col && typeof col.id === 'string' && col.id) ||
        ('accessorKey' in col && typeof col.accessorKey === 'string' && col.accessorKey) ||
        undefined;
      if (!id) return;
      const meta = col.meta as DataTableColumnMeta | undefined;
      if (meta?.filter?.hidden) ids.push(id);
    });
    return ids;
  }, [columns]);

  useEffect(() => {
    if (hiddenFilterColumnIds.length === 0) return;
    setColumnVisibilityState((prev) => {
      let changed = false;
      const next = { ...prev };
      hiddenFilterColumnIds.forEach((id) => {
        if (next[id] !== false) {
          next[id] = false;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [hiddenFilterColumnIds]);

  const handleResetToDefaults = useCallback(() => {
    // Clear persisted preferences first (if enabled)
    if (preferencesApi.storageKey) {
      try {
        localStorage.removeItem(preferencesApi.storageKey);
      } catch {
        // Ignore localStorage errors
      }
    }

    setSortingState([]);
    setColumnOrderState([]);
    setColumnSizing({});
    setPinnedColumns(preferencesApi.defaultPinned);
    setColumnVisibilityState(preferencesApi.defaultVisibility);
  }, [preferencesApi.defaultPinned, preferencesApi.defaultVisibility, preferencesApi.storageKey]);

  // Virtualization ref (will be initialized after table creation)
  const tableContainerRef = useRef<HTMLDivElement>(null);
  // Ref for Load More row (for IntersectionObserver)
  const loadMoreRef = useRef<HTMLTableRowElement>(null);
  // Ref for Load More button (for IntersectionObserver when autoLoad is enabled)
  const loadMoreButtonRef = useRef<HTMLButtonElement>(null);
  // Cache for ScrollArea viewport element to avoid repeated querySelector calls
  const viewportRef = useRef<HTMLElement | null>(null);
  // Ref for storing actual row height for more accurate virtualization
  const rowHeightRef = useRef<number>(48);

  // Generate skeleton data and columns when loading
  const { skeletonData, skeletonColumns } = useMemo(() => {
    if (!loading || !showSkeletonOnLoading) {
      return { skeletonData: null, skeletonColumns: null };
    }

    // Determine number of skeleton rows
    const rows = skeletonRows || pagination?.pageSize || 10;

    // Generate skeleton data
    const skelData = Array.from({ length: rows }, (_, index) => {
      const skelRow: Record<string, unknown> = {
        __skeleton_id: index,
        id: index,
      };
      columns.forEach((col) => {
        const key =
          'accessorKey' in col && typeof col.accessorKey === 'string'
            ? col.accessorKey
            : col.id || `col_${index}`;
        if (key !== 'id') {
          skelRow[key] = null;
        }
      });
      return skelRow;
    });

    // Generate skeleton columns
    const skelColumns = columns.map((column) => {
      const columnId =
        column.id ||
        ('accessorKey' in column && typeof column.accessorKey === 'string'
          ? column.accessorKey
          : 'unknown');
      const meta = column.meta as DataTableColumnMeta | undefined;

      return {
        ...column,
        cell: customSkeletonCell
          ? () => customSkeletonCell(columnId, meta)
          : () => <DataTableSkeletonCell columnId={columnId} meta={meta} />,
      };
    });

    return { skeletonData: skelData, skeletonColumns: skelColumns };
  }, [
    loading,
    showSkeletonOnLoading,
    columns,
    pagination?.pageSize,
    skeletonRows,
    customSkeletonCell,
  ]);

  const ruleFilteredRealData = useMemo(() => {
    if (!effectiveRuleFilteringSanitized) return realData;
    return applyRuleFilterStateV1(
      realData,
      effectiveRuleFilteringSanitized.state,
      ruleFilterFieldsById,
    );
  }, [realData, effectiveRuleFilteringSanitized, ruleFilterFieldsById]);

  // Use skeleton data/columns when loading, otherwise use real data/columns
  // Memoize to prevent race conditions when data updates asynchronously
  // Note: Parent components should properly manage loading state to include isFetching
  // when data is empty or being refetched to prevent race conditions:
  // - loading || (isFetching && data.length === 0) || (isFetching && !data)
  // This ensures skeleton is shown until data is actually ready, even if cached data exists
  // IMPORTANT: data dependency ensures finalData updates when data prop changes
  // React Query and other data sources should provide new array references on data changes
  const finalData = useMemo(() => {
    // When loading, always show skeleton (even if data is already empty array)
    // This prevents showing empty state during loading
    if (loading && showSkeletonOnLoading) {
      // If skeletonData exists, use it
      if (skeletonData) {
        return skeletonData as TData[];
      }
      // If skeletonData not yet created but loading, return empty array
      // skeletonColumns will handle rendering skeleton cells
      return [];
    }
    // Only return real data when not loading
    // Ensure we always return a valid array, even if data is undefined/null
    return effectiveRuleFiltering ? ruleFilteredRealData : realData;
  }, [
    loading,
    showSkeletonOnLoading,
    skeletonData,
    effectiveRuleFiltering,
    ruleFilteredRealData,
    realData,
  ]);

  const finalColumns = useMemo(() => {
    if (loading && showSkeletonOnLoading && skeletonColumns) {
      return skeletonColumns;
    }
    return columns;
  }, [loading, showSkeletonOnLoading, skeletonColumns, columns]);

  // Create safe getRowId function for skeleton data
  const safeGetRowId = useMemo(() => {
    if (loading && showSkeletonOnLoading && skeletonData) {
      return (row: TData) => {
        const r: unknown = row;
        if (isRecord(r)) {
          const skelId = r.__skeleton_id;
          if (typeof skelId === 'number' || typeof skelId === 'string') return `skeleton_${skelId}`;
          const id = r.id;
          if (typeof id === 'number' || typeof id === 'string') return `skeleton_${id}`;
        }
        return `skeleton_${Math.random()}`;
      };
    }
    return getRowId;
  }, [getRowId, isRecord, loading, showSkeletonOnLoading, skeletonData]);

  const ruleFilterToolbarSlot = useMemo(() => {
    if (!effectiveRuleFilteringSanitized) return null;
    return (
      <RuleBuilderFilterV1
        fields={ruleFilterFieldsWithOptions}
        state={effectiveRuleFilteringSanitized.state}
        onChange={effectiveRuleFilteringSanitized.onChange}
      />
    );
  }, [effectiveRuleFilteringSanitized, ruleFilterFieldsWithOptions]);

  const mergedToolbarLeftSlot = useMemo(() => {
    if (!toolbarLeftSlot && !ruleFilterToolbarSlot) return undefined;
    return (
      <>
        {toolbarLeftSlot}
        {ruleFilterToolbarSlot}
      </>
    );
  }, [toolbarLeftSlot, ruleFilterToolbarSlot]);

  const ruleFilterChipsSlot = useMemo(() => {
    if (!effectiveRuleFilteringSanitized) return null;
    if (!effectiveRuleFilteringSanitized.state.rules.length) return null;
    return (
      <RuleFilterChipsV1
        fields={ruleFilterFieldsWithOptions}
        state={effectiveRuleFilteringSanitized.state}
        onRemoveRule={(ruleId) => {
          effectiveRuleFilteringSanitized.onChange({
            version: 1,
            rules: effectiveRuleFilteringSanitized.state.rules.filter((r) => r.id !== ruleId),
          });
        }}
        onClearAll={() => {
          effectiveRuleFilteringSanitized.onChange({ version: 1, rules: [] });
        }}
      />
    );
  }, [effectiveRuleFilteringSanitized, ruleFilterFieldsWithOptions]);

  const mergedToolbarBottomSlot = useMemo(() => {
    if (!toolbarBottomSlot && !ruleFilterChipsSlot) return undefined;
    return (
      <>
        {ruleFilterChipsSlot}
        {toolbarBottomSlot}
      </>
    );
  }, [toolbarBottomSlot, ruleFilterChipsSlot]);

  // Table instance
  // For load-more pagination, we don't apply pagination model to show all loaded data
  // For standard pagination, we use getPaginationRowModel to paginate data
  const table = useReactTable({
    data: finalData,
    columns: finalColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: paginationType === 'load-more' ? undefined : getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    onSortingChange: setSortingState,
    onColumnFiltersChange: setColumnFiltersState,
    onGlobalFilterChange: setGlobalFilterState,
    onColumnVisibilityChange: setColumnVisibilityState,
    onRowSelectionChange: setRowSelectionState,
    onPaginationChange: setPaginationState,
    onColumnSizingChange: setColumnSizing,
    onColumnOrderChange: setColumnOrderState,
    state: {
      sorting: sortingState,
      columnFilters: columnFiltersState,
      globalFilter: globalFilterState,
      columnVisibility: columnVisibilityState,
      rowSelection: rowSelectionState,
      // For load-more, pagination state doesn't affect displayed rows
      // but we still keep it for consistency
      pagination: paginationState,
      columnSizing: columnSizing,
      columnOrder: columnOrderState,
    },
    enableSorting,
    enableRowSelection,
    manualPagination,
    pageCount: manualPagination && pagination?.pageCount ? pagination.pageCount : undefined,
    enableColumnResizing: true,
    columnResizeMode: 'onChange',
    getRowId: safeGetRowId,
    ...props,
  });

  // Virtualization (after table is created)
  // Memoize rows to avoid creating new array reference on every render
  // This prevents unnecessary re-renders during virtualization scrolling
  // Include sortingState to ensure rows update when sorting changes
  // IMPORTANT: Include finalData reference in dependencies to detect data changes
  // This ensures table updates when data changes, even if length stays the same
  // Using finalData directly ensures we detect when React Query or parent component
  // provides new data array reference
  const rowModel = table.getRowModel();
  // IMPORTANT:
  // Do not memoize rows too aggressively: table pagination can change the row set
  // without changing rows.length (e.g., page 1 -> page 2 still has 10 rows).
  // Also, over-memoization here can trigger ref churn in ScrollArea and lead to
  // "Maximum update depth exceeded" in some environments.
  const rows = rowModel.rows;

  // Memoize shouldVirtualize to avoid recalculation on every render
  const shouldVirtualize = useMemo(() => {
    // Custom view uses non-table layout; disable row virtualization by default to avoid measuring Table.Row.
    if (view === 'custom') return false;
    return enableVirtualization ?? rows.length > virtualizationThreshold;
  }, [enableVirtualization, rows.length, virtualizationThreshold, view]);

  // Memoize final noScrollArea value to avoid recalculation on every render
  // For table scroll mode and virtualization, we keep ScrollArea enabled for proper scrolling
  // ScrollArea is required for scrollMode='table' to work correctly with flex constraints
  const finalNoScrollArea = useMemo(() => {
    // Contract: scrollMode='table' requires internal ScrollArea to provide a stable scroll container
    // for sticky header and table-body scrolling. Never allow consumers to disable it in this mode.
    if (scrollMode === 'table') return false;
    return noScrollArea ?? false;
  }, [scrollMode, noScrollArea]);

  // Memoize scroll mode to avoid recalculation on every render
  // - 'container': scroll happens in parent container, table grows naturally (old behavior)
  // - 'table': scroll happens inside table via ScrollArea with sticky header (new behavior)
  const isContainerScroll = useMemo(() => scrollMode === 'container', [scrollMode]);

  // Determine if dividers should be shown
  // If showStickedDividers is explicitly set, use that value
  // Otherwise, show dividers for 'container' scrollMode and hide for 'table' scrollMode
  const shouldShowDividers = useMemo(
    () => showStickedDividers ?? isContainerScroll,
    [showStickedDividers, isContainerScroll],
  );

  // Memoize getScrollElement to avoid repeated querySelector calls
  // Cache viewport element in ref to improve performance
  const getScrollElement = useCallback(() => {
    if (shouldVirtualize && tableContainerRef.current) {
      // Use a cached viewport if it's still valid
      if (viewportRef.current && tableContainerRef.current.contains(viewportRef.current)) {
        return viewportRef.current;
      }
      // Find viewport element and cache it
      const viewport = tableContainerRef.current.querySelector(
        '.rt-ScrollAreaViewport',
      ) as HTMLElement;
      if (viewport) {
        viewportRef.current = viewport;
        return viewport;
      }
    }
    return tableContainerRef.current;
  }, [shouldVirtualize]);

  // Use more accurate row height estimation
  // Measure actual row height and use average for better accuracy
  const estimateSize = useCallback(() => {
    return rowHeightRef.current;
  }, []);

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement,
    estimateSize,
    overscan: 5, // Reduced overscan to minimize re-renders while maintaining smooth scrolling
    enabled: shouldVirtualize,
    // Use default scrollPadding (0) for smoother scrolling
  });

  // Get virtual items - rowVirtualizer manages its own updates during scroll
  // Don't over-memoize as virtualItems need to update during scrolling
  // The virtualizer itself handles optimization internally
  const virtualItems = shouldVirtualize ? rowVirtualizer.getVirtualItems() : [];

  // Helper function to normalize size values
  const normalizeSize = useCallback((size: number | string | undefined): string => {
    if (size === undefined) return '';
    if (typeof size === 'number') {
      return `${size}px`;
    }
    return size;
  }, []);

  const normalizeMinSize = useCallback(
    (size: number | string | undefined): string => {
      if (size === undefined) return '';
      if (size === 'auto') {
        return 'auto';
      }
      return normalizeSize(size);
    },
    [normalizeSize],
  );

  const normalizeMaxSize = useCallback(
    (size: number | string | undefined): string => {
      if (size === undefined) return '';
      if (size === 'auto') {
        return 'auto';
      }
      return normalizeSize(size);
    },
    [normalizeSize],
  );

  // Create a map of original columns by ID for fast lookup
  const originalColumnsMap = useMemo(() => {
    const map = new Map<string, (typeof columns)[0]>();
    columns.forEach((col) => {
      const id =
        col.id ||
        ('accessorKey' in col && typeof col.accessorKey === 'string' ? col.accessorKey : undefined);
      if (id) {
        map.set(id, col);
      }
    });
    return map;
  }, [columns]);

  // Memoize table state and visible columns to prevent new object/array references on every render
  // This stabilizes dependencies for gridColumns memoization and prevents re-renders during virtualization
  // Use component state and stable values for dependencies instead of calling table.getState() in deps
  const tableState = useMemo(
    () => table.getState(),
    [
      columnSizing,
      columnVisibilityState,
      sortingState.length,
      JSON.stringify(sortingState), // Deep comparison of sorting state to detect changes
      columnFiltersState.length,
      JSON.stringify(columnFiltersState), // Deep comparison of filters
      globalFilterState,
      columnOrderState.length,
      columnOrderState.join(','), // Include column order in dependencies
    ],
  );

  // Memoize columnSizingState with stable dependencies
  // Use columnSizing from component state and JSON.stringify for deep comparison
  const columnSizingState = useMemo(() => {
    return tableState.columnSizing;
  }, [tableState, JSON.stringify(columnSizing)]);

  // Memoize visibleColumns to prevent new array reference on every render
  // Include columnOrderState to ensure columns are in correct order for CSS Grid
  // Note: table.getVisibleFlatColumns() should already respect columnOrder, but we ensure it here
  const visibleColumns = useMemo(() => {
    const columns = table.getVisibleFlatColumns();
    const columnOrder = table.getState().columnOrder;
    if (columnOrder.length > 0) {
      // Sort columns according to columnOrder
      const orderedColumns = columnOrder
        .map((id) => columns.find((col) => col.id === id))
        .filter((col): col is (typeof columns)[0] => col !== undefined);
      // Add any columns not in columnOrder (new columns or columns that were removed from order)
      const remainingColumns = columns.filter((col) => !columnOrder.includes(col.id));
      return [...orderedColumns, ...remainingColumns];
    }
    return columns;
  }, [
    // Use table.getVisibleFlatColumns() result directly instead of table object
    // This ensures we react to changes in column order and visibility
    table.getVisibleFlatColumns().length,
    columnOrderState.length,
    columnOrderState.join(','), // Include column order in dependencies
    Object.keys(columnVisibilityState).length,
    // Also include sorting state length to ensure columns update when sorting changes
    // (though sorting shouldn't affect column order, it may affect column visibility in some cases)
    sortingState.length,
  ]);

  // Generate CSS grid columns for VISIBLE columns only
  // Memoize with stable dependencies to prevent re-renders during virtualization scrolling
  const gridColumns = useMemo(() => {
    return visibleColumns
      .map((column) => {
        const originalColumn = originalColumnsMap.get(column.id);
        const meta =
          (originalColumn?.meta as DataTableColumnMeta | undefined) ||
          (column.columnDef.meta as DataTableColumnMeta | undefined);

        const currentSize = columnSizingState[column.id];

        if (currentSize) {
          return `${currentSize}px`;
        }

        if (meta?.size === 'auto') {
          if (!meta.minSize && !meta.maxSize) {
            return 'auto';
          }
          const minSize = meta.minSize ? normalizeMinSize(meta.minSize) : 'min-content';
          const maxSize = meta.maxSize ? normalizeMaxSize(meta.maxSize) : '1fr';
          return `minmax(${minSize}, ${maxSize})`;
        }

        if (meta?.size !== undefined && meta.size !== 'auto') {
          const sizeValue = normalizeSize(meta.size);
          const minSize = meta.minSize ? normalizeMinSize(meta.minSize) : sizeValue;
          const maxSize = meta.maxSize ? normalizeMaxSize(meta.maxSize) : sizeValue;
          if (minSize === maxSize) {
            return minSize;
          }
          return `minmax(${minSize}, ${maxSize})`;
        }

        if (meta?.minSize !== undefined || meta?.maxSize !== undefined) {
          const minSize = meta.minSize ? normalizeMinSize(meta.minSize) : 'min-content';
          const maxSize = meta.maxSize ? normalizeMaxSize(meta.maxSize) : '1fr';
          return `minmax(${minSize}, ${maxSize})`;
        }

        if (meta?.width) {
          return meta.width;
        }
        if (meta?.minWidth && meta?.maxWidth) {
          return `minmax(${meta.minWidth}, ${meta.maxWidth})`;
        }
        if (meta?.minWidth) {
          return `minmax(${meta.minWidth}, 1fr)`;
        }

        return '1fr';
      })
      .join(' ');
  }, [
    // Use stable dependencies: lengths and keys instead of objects/arrays
    visibleColumns.length,
    visibleColumns.map((col) => col.id).join(','), // Include column order in dependencies
    Object.keys(columnSizingState).join(','),
    JSON.stringify(columnSizingState),
    originalColumnsMap,
    normalizeSize,
    normalizeMinSize,
    normalizeMaxSize,
  ]);

  // Generate CSS classes for table state
  const isResizing = table.getState().columnSizingInfo.isResizingColumn;
  // Empty state should only show when not loading, and there are no rows
  // During loading, skeleton is shown instead of empty state
  const isEmpty = !loading && table.getRowModel().rows?.length === 0;
  const tableClasses = useMemo(() => {
    const classes = ['data-table'];

    if (isResizing) {
      classes.push('data-table-resizing');
    }

    if (loading && showSkeletonOnLoading) {
      classes.push('data-table-skeleton');
    }

    if (isEmpty) {
      classes.push('data-table-empty');
    }

    if (className) {
      classes.push(className);
    }

    return classes.join(' ');
  }, [isResizing, loading, showSkeletonOnLoading, isEmpty, className]);

  // Generate CSS custom properties for advanced column control
  // Use stable visibleColumns and columnSizingState extracted above to prevent re-renders
  const tableCustomProperties = useMemo(() => {
    const properties: Record<string, string> = {
      '--table-columns': gridColumns,
    };

    visibleColumns.forEach((column, index) => {
      const originalColumn = originalColumnsMap.get(column.id);
      const meta =
        (originalColumn?.meta as DataTableColumnMeta | undefined) ||
        (column.columnDef.meta as DataTableColumnMeta | undefined);

      const currentSize = columnSizingState[column.id];

      if (currentSize) {
        properties[`--table-column-${index}-width`] = `${currentSize}px`;
      } else if (meta?.size !== undefined && meta.size !== 'auto') {
        properties[`--table-column-${index}-width`] = normalizeSize(meta.size);
      } else if (meta?.width) {
        properties[`--table-column-${index}-width`] = meta.width;
      }

      if (meta?.minSize !== undefined) {
        properties[`--table-column-${index}-min-width`] = normalizeMinSize(meta.minSize);
      } else if (meta?.minWidth) {
        properties[`--table-column-${index}-min-width`] = meta.minWidth;
      }

      if (meta?.maxSize !== undefined) {
        properties[`--table-column-${index}-max-width`] = normalizeMaxSize(meta.maxSize);
      } else if (meta?.maxWidth) {
        properties[`--table-column-${index}-max-width`] = meta.maxWidth;
      }
    });

    return properties;
  }, [
    // Use stable dependencies: gridColumns string, lengths and keys instead of objects/arrays
    gridColumns,
    visibleColumns.length,
    visibleColumns.map((col) => col.id).join(','), // Include column order in dependencies
    Object.keys(columnSizingState).join(','),
    JSON.stringify(columnSizingState),
    originalColumnsMap,
    normalizeSize,
    normalizeMinSize,
    normalizeMaxSize,
  ]);

  // Handle pagination changes
  useEffect(() => {
    if (pagination?.onPaginationChange) {
      pagination.onPaginationChange({
        pageIndex: paginationState.pageIndex,
        pageSize: paginationState.pageSize,
      });
    }
  }, [paginationState, pagination]);

  // Save page size to localStorage when it changes
  useEffect(() => {
    // When per-table preferences are enabled, do not update the global page size
    if (preferences?.key) return;
    if (!pagination?.pageSize && paginationState.pageSize !== globalPageSize) {
      setGlobalPageSize(paginationState.pageSize);
    }
  }, [
    preferences?.key,
    paginationState.pageSize,
    globalPageSize,
    setGlobalPageSize,
    pagination?.pageSize,
  ]);

  // Update pagination state when global page size changes
  useEffect(() => {
    // When per-table preferences are enabled, do not sync from the global page size
    if (preferences?.key) return;
    if (!pagination?.pageSize && globalPageSize !== paginationState.pageSize) {
      setPaginationState((prev) => ({
        ...prev,
        pageSize: globalPageSize,
        pageIndex: 0,
      }));
    }
  }, [preferences?.key, globalPageSize, pagination?.pageSize]);

  // Memoize getScrollRoot for IntersectionObserver to avoid recreating function on every render
  const getScrollRoot = useCallback(() => {
    // For container scroll mode, use table container or ScrollArea viewport
    if (isContainerScroll && tableContainerRef.current) {
      // For ScrollArea, find the viewport element
      const viewport = tableContainerRef.current.querySelector('.rt-ScrollAreaViewport');
      if (viewport) {
        return viewport;
      }
      // Fallback to table container
      return tableContainerRef.current;
    }
    // For table scroll mode or when no container, use null (viewport)
    // This observes relative to the browser viewport
    return null;
  }, [isContainerScroll]);

  // IntersectionObserver for automatic loading in load-more mode
  useEffect(() => {
    // Only enable IntersectionObserver when autoLoad is enabled
    if (
      paginationType !== 'load-more' ||
      !pagination?.autoLoad ||
      !pagination?.hasNextPage ||
      !pagination?.onLoadMore
    ) {
      return;
    }

    let observer: IntersectionObserver | null = null;

    // Use requestAnimationFrame to ensure DOM is updated and refs are set
    const rafId = requestAnimationFrame(() => {
      // Use button ref if available (more precise), otherwise fallback to row ref
      const targetElement = loadMoreButtonRef.current || loadMoreRef.current;
      if (!targetElement) return;

      const scrollRoot = getScrollRoot();

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          // Check current pagination state inside callback to get latest values
          if (
            entry.isIntersecting &&
            pagination?.hasNextPage &&
            !pagination?.isFetchingNextPage &&
            pagination?.onLoadMore
          ) {
            pagination.onLoadMore();
          }
        },
        {
          root: scrollRoot,
          rootMargin: '100px', // Start loading 100px before element is visible
          threshold: 0.1,
        },
      );

      observer.observe(targetElement);
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (observer) {
        observer.disconnect();
      }
    };
  }, [
    paginationType,
    pagination?.autoLoad,
    pagination?.hasNextPage,
    pagination?.onLoadMore,
    getScrollRoot,
    rows.length,
  ]);

  // Measure actual row height after first render for more accurate virtualization
  // This helps eliminate micro-stutters caused by incorrect height estimation
  useEffect(() => {
    if (shouldVirtualize && rows.length > 0 && tableContainerRef.current) {
      // Use requestAnimationFrame to ensure DOM is ready
      const rafId = requestAnimationFrame(() => {
        const firstRow = tableContainerRef.current?.querySelector(
          '.table__row:not(.data-table-empty-row)',
        );
        if (firstRow) {
          const height = firstRow.getBoundingClientRect().height;
          if (height > 0) {
            const roundedHeight = Math.round(height);
            // Only update if height changed significantly to avoid unnecessary updates
            if (Math.abs(rowHeightRef.current - roundedHeight) > 1) {
              rowHeightRef.current = roundedHeight;
            }
          }
        }
      });
      return () => cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [shouldVirtualize, rows.length]);

  // Memoize table container styles to avoid recalculation on every render
  const tableContainerStyle = useMemo(
    () => ({
      // For container scroll mode: allow natural height, scroll happens in parent
      // For table scroll mode: the ScrollArea viewport inside Table.Root handles the scrolling.
      // This container must be flex-friendly (minHeight: 0) and must not introduce a second scroll.
      // IMPORTANT: In scrollMode='table' we must constrain height, otherwise the table will
      // grow with its content and the page will scroll instead of the internal ScrollArea.
      // Use a sane default that works without relying on parent layout height.
      height: isContainerScroll ? 'auto' : 'min(400px, 90vh)',
      maxHeight: isContainerScroll ? 'none' : '100%',
      minHeight: isContainerScroll ? 'auto' : 0,
      overflow: (shouldVirtualize && finalNoScrollArea
        ? 'auto' // fallback: virtualization without ScrollArea
        : isContainerScroll
          ? 'visible'
          : 'hidden') as React.CSSProperties['overflow'],
    }),
    [isContainerScroll, shouldVirtualize, finalNoScrollArea],
  );

  // Memoize main container styles to avoid recalculation on every render
  const mainContainerStyle = useMemo(
    () => ({
      // Container scroll mode: natural height, scroll in parent
      // Table scroll mode: 100% height with flex constraints for ScrollArea.
      // Consumers/pages are responsible for providing a constrained parent height.
      height: isContainerScroll ? 'auto' : '100%',
      minHeight: isContainerScroll ? 'auto' : 0,
      ...style,
    }),
    [isContainerScroll, style],
  );

  // Check if rule filtering is active
  const hasActiveRuleFiltering = useMemo(() => {
    return Boolean(effectiveRuleFilteringSanitized?.state.rules?.length);
  }, [effectiveRuleFilteringSanitized]);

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
    <NewDataGridView<TData, TValue>
      table={table}
      data={data}
      onResetToDefaults={handleResetToDefaults}
      rows={rows}
      rowVirtualizer={rowVirtualizer}
      virtualItems={virtualItems}
      shouldVirtualize={shouldVirtualize}
      tableContainerRef={tableContainerRef}
      loadMoreRef={loadMoreRef}
      loadMoreButtonRef={loadMoreButtonRef}
      originalColumnsMap={originalColumnsMap}
      gridColumns={gridColumns}
      tableClasses={tableClasses}
      tableCustomProperties={tableCustomProperties}
      finalNoScrollArea={finalNoScrollArea}
      size={size}
      isContainerScroll={isContainerScroll}
      shouldShowDividers={shouldShowDividers}
      mainContainerStyle={mainContainerStyle}
      tableContainerStyle={tableContainerStyle}
      stickyHeader={stickyHeader}
      pinnedColumns={pinnedColumns}
      onPinChange={handlePinChange}
      globalFilterState={globalFilterState}
      setGlobalFilterState={setGlobalFilterState}
      hasActiveRuleFiltering={hasActiveRuleFiltering}
      loading={loading}
      showSkeletonOnLoading={showSkeletonOnLoading}
      view={view}
      renderItem={renderItem}
      itemsContainerClassName={itemsContainerClassName}
      itemsContainerStyle={itemsContainerStyle}
      customLoadingContent={customLoadingContent}
      emptyMessage={emptyMessage}
      emptyIcon={emptyIcon}
      customEmptyContent={customEmptyContent}
      className={className}
      enableFiltering={enableFiltering}
      enableColumnVisibility={enableColumnVisibility}
      enablePagination={enablePagination}
      paginationType={paginationType}
      searchPlaceholder={searchPlaceholder}
      pageSizeOptions={pageSizeOptions}
      manualPagination={manualPagination}
      withDividers={withDividers}
      beforeSlot={beforeSlot}
      afterSlot={afterSlot}
      toolbarLeftSlot={mergedToolbarLeftSlot}
      toolbarCenterSlot={toolbarCenterSlot}
      toolbarRightSlot={toolbarRightSlot}
      toolbarBottomSlot={mergedToolbarBottomSlot}
      sortingDropdown={sortingDropdown}
      pagination={pagination}
      enableRowClick={enableRowClick}
      onRowClick={onRowClick}
      getRowClassName={getRowClassName}
    />
  );
}
