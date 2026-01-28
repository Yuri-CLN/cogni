import type { ColumnDef } from '@tanstack/react-table';
import type {
  DataTableColumnMeta,
  DataTableHeaderConfig,
  DataTableRuleFilterMeta,
  RuleFilterFieldType,
} from '../types';
import type { EntityType } from '@/components/ui/StatusChip/config';

export interface RuleFilterFieldDef<Row = unknown> {
  id: string;
  label: string;
  type: RuleFilterFieldType;
  filterable: boolean;
  hidden: boolean;
  /**
   * UI hint for Rule Builder input rendering.
   * - 'language': use LanguageSelect / LanguageMultiSelect (variant-only mode)
   * - undefined: default rendering
   */
  uiKind?: 'language';
  options?: Array<{ value: string; label: string }>;
  accessor: (row: Row) => unknown;
  normalizeForFilter?: (value: unknown, row: Row) => unknown;
  entityIdKey?: string;
  /**
   * For status fields, this allows using the same entityType overrides
   * as the StatusChip/DataCell rendering (e.g. 'project', 'bid', etc.).
   */
  statusEntityType?: EntityType;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}

function getByPath(obj: unknown, path: string): unknown {
  if (!obj || !path) return undefined;
  if (!path.includes('.')) {
    return isObject(obj) ? obj[path] : undefined;
  }
  let acc: unknown = obj;
  for (const key of path.split('.')) {
    if (!isObject(acc)) return undefined;
    acc = acc[key];
  }
  return acc;
}

function getColumnId<TData, TValue>(col: ColumnDef<TData, TValue>): string | undefined {
  if ('id' in col && typeof col.id === 'string' && col.id) return col.id;
  if ('accessorKey' in col && typeof col.accessorKey === 'string' && col.accessorKey) {
    return col.accessorKey;
  }
  return undefined;
}

function getColumnLabel<TData, TValue>(col: ColumnDef<TData, TValue>, fallbackId: string): string {
  const header = (col as unknown as { header?: unknown }).header;
  if (typeof header === 'string' && header.trim()) return header;
  if (isObject(header) && 'title' in header) {
    const title = (header as unknown as DataTableHeaderConfig).title;
    if (typeof title === 'string' && title.trim()) return title;
  }
  return fallbackId;
}

function inferFieldTypeFromVariant(variant?: string): RuleFilterFieldType {
  switch (variant) {
    case 'number':
    case 'count':
    case 'price':
    case 'fileSize':
      return 'number';
    case 'date':
    case 'targetDate':
      return 'date';
    case 'datetime':
    case 'time':
      return 'datetime';
    case 'boolean':
      return 'boolean';
    case 'status':
      return 'status';
    case 'user':
      return 'user';
    case 'userName':
      // userName renders a string and should behave like text in filters by default
      return 'text';
    case 'project':
      // project cell renders project name/title; default to text matching (contains/starts/ends)
      return 'text';
    case 'languages':
    case 'chips':
      return 'tags';
    default:
      return 'text';
  }
}

function getColumnAccessor<TData, TValue>(
  col: ColumnDef<TData, TValue>,
  filterMeta?: DataTableRuleFilterMeta<TData>,
): (row: TData) => unknown {
  if (filterMeta?.accessor) return filterMeta.accessor;

  if ('accessorFn' in col && typeof col.accessorFn === 'function') {
    return col.accessorFn as (row: TData) => unknown;
  }

  if ('accessorKey' in col && typeof col.accessorKey === 'string' && col.accessorKey) {
    const key = col.accessorKey;
    return (row: TData) => getByPath(row, key);
  }

  // Fallback: no accessor available (treat as always undefined)
  return () => undefined;
}

export function buildRuleFilterFieldsFromColumns<TData, TValue>(
  columns: ColumnDef<TData, TValue>[],
): RuleFilterFieldDef<TData>[] {
  const fields: RuleFilterFieldDef<TData>[] = [];

  columns.forEach((col) => {
    const id = getColumnId(col);
    if (!id) return;

    const meta = (col as unknown as { meta?: unknown }).meta as DataTableColumnMeta | undefined;
    const filterMeta = meta?.filter as DataTableRuleFilterMeta<TData> | undefined;

    const systemColumn = Boolean(meta?.systemColumn);

    const filterable = filterMeta?.filterable ?? (systemColumn ? false : true);

    if (!filterable) return;

    const fieldType = filterMeta?.type ?? inferFieldTypeFromVariant(meta?.cell?.variant);

    const statusEntityType =
      fieldType === 'status' && meta?.cell?.entityType && typeof meta.cell.entityType === 'string'
        ? meta.cell.entityType
        : undefined;

    const uiKind = meta?.cell?.variant === 'languages' ? 'language' : undefined;

    fields.push({
      id,
      label: getColumnLabel(col, id),
      type: fieldType,
      filterable: true,
      hidden: Boolean(filterMeta?.hidden),
      uiKind,
      options: filterMeta?.options,
      accessor: getColumnAccessor(col, filterMeta),
      normalizeForFilter: filterMeta?.normalizeForFilter,
      entityIdKey: filterMeta?.entityIdKey,
      statusEntityType,
    });
  });

  // Stable ordering: by label, then id
  return fields.sort((a, b) => {
    const byLabel = a.label.localeCompare(b.label);
    if (byLabel !== 0) return byLabel;
    return a.id.localeCompare(b.id);
  });
}
