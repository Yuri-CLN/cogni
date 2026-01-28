'use client';

import type {
  ColumnDef,
  ColumnOrderState,
  SortingState,
  VisibilityState,
} from '@tanstack/react-table';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DataTableColumnMeta } from '../types';

export interface DataGridPreferencesConfig {
  key: string;
  version?: number;
}

type PinnedColumnsState = Record<string, 'left' | 'right'>;

type StoredPrefsV1 = {
  version: 1;
  updatedAt: string;
  sorting?: SortingState;
  columnVisibility?: VisibilityState;
  columnOrder?: ColumnOrderState;
  columnSizing?: Record<string, number>;
  pinnedColumns?: PinnedColumnsState;
  pageSize?: number;
};

function getColumnIdFromDef<TData, TValue>(col: ColumnDef<TData, TValue>): string | undefined {
  if ('id' in col && typeof col.id === 'string' && col.id) return col.id;
  if ('accessorKey' in col && typeof col.accessorKey === 'string' && col.accessorKey)
    return col.accessorKey;
  return undefined;
}

function buildExistingColumnIds<TData, TValue>(columns: ColumnDef<TData, TValue>[]): string[] {
  const ids: string[] = [];
  for (const col of columns) {
    const id = getColumnIdFromDef(col);
    if (id) ids.push(id);
  }
  return Array.from(new Set(ids));
}

function buildDefaultColumnVisibility<TData, TValue>(
  columns: ColumnDef<TData, TValue>[],
): VisibilityState {
  const visibility: VisibilityState = {};
  for (const col of columns) {
    const id = getColumnIdFromDef(col);
    if (!id) continue;
    const meta = (col as unknown as { meta?: unknown }).meta as DataTableColumnMeta | undefined;
    if (meta?.defaultHidden) {
      visibility[id] = false;
    }
  }
  return visibility;
}

function buildDefaultPinnedColumns<TData, TValue>(
  columns: ColumnDef<TData, TValue>[],
): PinnedColumnsState {
  const pinned: PinnedColumnsState = {};
  for (const col of columns) {
    const id = getColumnIdFromDef(col);
    if (!id) continue;
    const meta = (col as unknown as { meta?: unknown }).meta as DataTableColumnMeta | undefined;
    if (meta?.pinned) {
      pinned[id] = meta.pinned;
    }
  }
  return pinned;
}

function safeParseJSON(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function toNumberRecord(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  }
  return out;
}

function filterKeys<T extends Record<string, unknown>>(obj: T, allowed: Set<string>): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (allowed.has(k)) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

function normalizeSorting(value: unknown, allowed: Set<string>): SortingState {
  if (!Array.isArray(value)) return [];
  const arr = value as unknown[];
  return arr
    .filter((item): item is Record<string, unknown> => {
      return isRecord(item) && typeof item.id === 'string' && allowed.has(item.id);
    })
    .map((item) => ({ id: item.id as string, desc: Boolean(item.desc) }));
}

function normalizeVisibility(value: unknown, allowed: Set<string>): VisibilityState {
  if (!isRecord(value)) return {};
  const out: VisibilityState = {};
  for (const [k, v] of Object.entries(value)) {
    if (allowed.has(k) && typeof v === 'boolean') out[k] = v;
  }
  return out;
}

function normalizeOrder(value: unknown, allowed: Set<string>): ColumnOrderState {
  if (!Array.isArray(value)) return [];
  const arr = value as unknown[];
  return arr.filter((id): id is string => typeof id === 'string' && allowed.has(id));
}

function normalizePinned(value: unknown, allowed: Set<string>): PinnedColumnsState {
  if (!isRecord(value)) return {};
  const out: PinnedColumnsState = {};
  for (const [k, v] of Object.entries(value)) {
    if (!allowed.has(k)) continue;
    if (v === 'left' || v === 'right') out[k] = v;
  }
  return out;
}

function buildStorageKey(config: DataGridPreferencesConfig): string {
  const version = config.version ?? 1;
  return `new-datagrid:prefs:${config.key}:v${version}`;
}

export function useDataGridPreferences<TData, TValue>(params: {
  preferences?: DataGridPreferencesConfig;
  columns: ColumnDef<TData, TValue>[];
  pageSizeOptions?: number[];
  paginationType?: 'standard' | 'load-more';
  debounceMs?: number;
  state: {
    sorting: SortingState;
    columnVisibility: VisibilityState;
    columnOrder: ColumnOrderState;
    columnSizing: Record<string, number>;
    pinnedColumns: PinnedColumnsState;
    pageSize: number;
  };
  setState: {
    setSorting: (next: SortingState) => void;
    setColumnVisibility: (next: VisibilityState) => void;
    setColumnOrder: (next: ColumnOrderState) => void;
    setColumnSizing: (next: Record<string, number>) => void;
    setPinnedColumns: (next: PinnedColumnsState) => void;
    setPageSize: (next: number) => void;
  };
}) {
  const {
    preferences,
    columns,
    pageSizeOptions,
    paginationType,
    debounceMs = 300,
    state,
    setState,
  } = params;

  const [isMounted, setIsMounted] = useState(false);
  const didHydrateRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  const existingColumnIds = useMemo(() => buildExistingColumnIds(columns), [columns]);
  const allowedIdsSet = useMemo(() => new Set(existingColumnIds), [existingColumnIds]);

  const defaultVisibility = useMemo(() => buildDefaultColumnVisibility(columns), [columns]);
  const defaultPinned = useMemo(() => buildDefaultPinnedColumns(columns), [columns]);

  // Hydrate once on client mount
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    if (!preferences?.key) return;
    if (didHydrateRef.current) return;

    const storageKey = buildStorageKey(preferences);

    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) {
        // Ensure defaults are applied even when nothing stored
        if (Object.keys(defaultVisibility).length > 0) {
          setState.setColumnVisibility({ ...defaultVisibility, ...state.columnVisibility });
        }
        if (Object.keys(defaultPinned).length > 0) {
          setState.setPinnedColumns({ ...defaultPinned, ...state.pinnedColumns });
        }
        didHydrateRef.current = true;
        return;
      }

      const parsed = safeParseJSON(raw);
      if (!isRecord(parsed)) {
        didHydrateRef.current = true;
        return;
      }

      const sorting = normalizeSorting(parsed.sorting, allowedIdsSet);
      const columnVisibilityStored = normalizeVisibility(parsed.columnVisibility, allowedIdsSet);
      const columnOrder = normalizeOrder(parsed.columnOrder, allowedIdsSet);
      const columnSizing = filterKeys(toNumberRecord(parsed.columnSizing), allowedIdsSet) as Record<
        string,
        number
      >;
      const pinnedColumnsStored = normalizePinned(parsed.pinnedColumns, allowedIdsSet);

      // Defaults layer + stored layer
      const mergedVisibility: VisibilityState = {
        ...defaultVisibility,
        ...columnVisibilityStored,
      };

      const mergedPinned: PinnedColumnsState = {
        ...defaultPinned,
        ...pinnedColumnsStored,
      };

      setState.setSorting(sorting);
      setState.setColumnVisibility(mergedVisibility);
      setState.setColumnOrder(columnOrder);
      setState.setColumnSizing(columnSizing);
      setState.setPinnedColumns(mergedPinned);

      // Only persist pageSize for standard pagination (load-more is controlled by parent in this codebase)
      if (paginationType !== 'load-more') {
        const storedPageSize = parsed.pageSize;
        if (
          typeof storedPageSize === 'number' &&
          Number.isFinite(storedPageSize) &&
          storedPageSize > 0
        ) {
          if (!pageSizeOptions || pageSizeOptions.includes(storedPageSize)) {
            setState.setPageSize(storedPageSize);
          }
        }
      }
    } catch {
      // Ignore localStorage errors
    } finally {
      didHydrateRef.current = true;
    }
  }, [
    isMounted,
    preferences,
    allowedIdsSet,
    defaultVisibility,
    defaultPinned,
    paginationType,
    pageSizeOptions,
    setState,
    state.columnVisibility,
    state.pinnedColumns,
  ]);

  // Debounced save
  useEffect(() => {
    if (!isMounted) return;
    if (!preferences?.key) return;
    if (!didHydrateRef.current) return;

    const storageKey = buildStorageKey(preferences);

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      const payload: StoredPrefsV1 = {
        version: 1,
        updatedAt: new Date().toISOString(),
        sorting: state.sorting,
        columnVisibility: state.columnVisibility,
        columnOrder: state.columnOrder,
        columnSizing: state.columnSizing,
        pinnedColumns: state.pinnedColumns,
        pageSize: paginationType === 'load-more' ? undefined : state.pageSize,
      };

      try {
        localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch {
        // Ignore localStorage errors
      }
    }, debounceMs);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [
    isMounted,
    preferences,
    debounceMs,
    paginationType,
    state.sorting,
    state.columnVisibility,
    state.columnOrder,
    state.columnSizing,
    state.pinnedColumns,
    state.pageSize,
  ]);

  return {
    defaultVisibility,
    defaultPinned,
    storageKey: preferences?.key ? buildStorageKey(preferences) : null,
  };
}
