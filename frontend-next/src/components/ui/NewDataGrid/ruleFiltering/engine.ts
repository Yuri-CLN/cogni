import type { RuleFilterRule, RuleFilterStateV1 } from '../types';
import type { RuleFilterFieldDef } from './adapter';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object';
}

function isNil(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

function isEmptyValue(value: unknown): boolean {
  if (isNil(value)) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'string') return value.trim() === '';
  return false;
}

function normalizeText(value: unknown): string {
  if (isNil(value)) return '';
  if (typeof value === 'string') return value.toLowerCase().trim();
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value).toLowerCase().trim();
  }
  return '';
}

function extractLanguageCode(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (typeof value !== 'object') return '';

  const v = value as Record<string, unknown>;
  const raw = v.code ?? v.id ?? v.value ?? v.locale ?? v.locale_id ?? v.language ?? v.lang ?? v.key;
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'number') return String(raw);
  return '';
}

function toNumber(value: unknown): number | null {
  if (isNil(value)) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseLocalDateOnly(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string') {
    // Expect YYYY-MM-DD
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]) - 1;
      const d = Number(m[3]);
      const dt = new Date(y, mo, d);
      return Number.isNaN(dt.getTime()) ? null : dt;
    }
  }
  return null;
}

function toTimestamp(value: unknown): number | null {
  if (isNil(value)) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value instanceof Date) {
    const ts = value.getTime();
    return Number.isFinite(ts) ? ts : null;
  }
  if (typeof value === 'string') {
    // Try date-only first as LOCAL date (avoid UTC shift)
    const dateOnly = parseLocalDateOnly(value);
    if (dateOnly) return dateOnly.getTime();

    const ts = new Date(value).getTime();
    return Number.isFinite(ts) ? ts : null;
  }
  return null;
}

function toIdString(value: unknown): string {
  if (isNil(value)) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return '';
}

function toLocalDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function coerceBoolean(value: unknown): boolean | null {
  if (isNil(value)) return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1 ? true : value === 0 ? false : null;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (v === '1') return true;
    if (v === '0') return false;
  }
  return null;
}

function getEntityId(value: unknown, entityIdKey: string): unknown {
  if (isNil(value)) return null;
  if (!isRecord(value)) return value;
  return value[entityIdKey];
}

function extractValue<Row>(row: Row, field: RuleFilterFieldDef<Row>): unknown {
  const raw = field.accessor(row);
  return field.normalizeForFilter ? field.normalizeForFilter(raw, row) : raw;
}

function getBetweenBounds(value: unknown): { from: unknown; to: unknown } {
  if (Array.isArray(value) && value.length >= 2) {
    return { from: value[0], to: value[1] };
  }
  if (isRecord(value)) {
    const from = value.from ?? value.start ?? value.min;
    const to = value.to ?? value.end ?? value.max;
    return { from, to };
  }
  return { from: undefined, to: undefined };
}

function isRuleActive<Row>(rule: RuleFilterRule, field?: RuleFilterFieldDef<Row>): boolean {
  if (!field) return false;

  switch (rule.operator) {
    case 'is_empty':
    case 'is_not_empty':
    case 'is_true':
    case 'is_false':
      return true;
    case 'between': {
      const { from, to } = getBetweenBounds(rule.value);
      return !isEmptyValue(from) && !isEmptyValue(to);
    }
    case 'in':
    case 'not_in': {
      return Array.isArray(rule.value) && rule.value.length > 0;
    }
    default:
      return !isEmptyValue(rule.value);
  }
}

export function evaluateRuleV1<Row>(
  rule: RuleFilterRule,
  row: Row,
  field?: RuleFilterFieldDef<Row>,
): boolean {
  if (!field) return true;
  if (!isRuleActive(rule, field)) return true;

  const value = extractValue(row, field);

  // Common empty checks
  if (rule.operator === 'is_empty') return isEmptyValue(value);
  if (rule.operator === 'is_not_empty') return !isEmptyValue(value);

  // Boolean
  if (rule.operator === 'is_true') return coerceBoolean(value) === true;
  if (rule.operator === 'is_false') return coerceBoolean(value) === false;

  // Entity types
  if (field.type === 'user' || field.type === 'project') {
    const key = field.entityIdKey || 'id';
    const left = getEntityId(value, key);

    if (rule.operator === 'eq') return toIdString(left) === toIdString(rule.value);
    if (rule.operator === 'neq') return toIdString(left) !== toIdString(rule.value);
    if (rule.operator === 'in') {
      const list = Array.isArray(rule.value) ? rule.value : [];
      return list.some((v) => toIdString(v) === toIdString(left));
    }
    if (rule.operator === 'not_in') {
      const list = Array.isArray(rule.value) ? rule.value : [];
      return !list.some((v) => toIdString(v) === toIdString(left));
    }
  }

  // Tags (array-like)
  if (field.type === 'tags') {
    const arr = Array.isArray(value) ? value : isEmptyValue(value) ? [] : [value];
    const normalized =
      field.uiKind === 'language'
        ? arr.map((v) => normalizeText(extractLanguageCode(v)))
        : arr.map((v) => normalizeText(v));

    const rightSingle =
      field.uiKind === 'language'
        ? normalizeText(extractLanguageCode(rule.value))
        : normalizeText(rule.value);

    if (rule.operator === 'eq') return normalized.includes(rightSingle);
    if (rule.operator === 'neq') return !normalized.includes(rightSingle);
    if (rule.operator === 'in') {
      const list = Array.isArray(rule.value) ? rule.value : [];
      const want =
        field.uiKind === 'language'
          ? list.map((v) => normalizeText(extractLanguageCode(v)))
          : list.map((v) => normalizeText(v));
      return want.some((v) => normalized.includes(v));
    }
    if (rule.operator === 'not_in') {
      const list = Array.isArray(rule.value) ? rule.value : [];
      const want =
        field.uiKind === 'language'
          ? list.map((v) => normalizeText(extractLanguageCode(v)))
          : list.map((v) => normalizeText(v));
      return !want.some((v) => normalized.includes(v));
    }
  }

  // Date/Datetime
  if (field.type === 'date' || field.type === 'datetime') {
    const leftTs = toTimestamp(value);
    if (leftTs === null) return false;

    if (rule.operator === 'on') {
      const rightTs = toTimestamp(rule.value);
      if (rightTs === null) return true;
      return toLocalDateKey(leftTs) === toLocalDateKey(rightTs);
    }

    if (rule.operator === 'before') {
      const rightTs = toTimestamp(rule.value);
      if (rightTs === null) return true;
      return leftTs < rightTs;
    }

    if (rule.operator === 'after') {
      const rightTs = toTimestamp(rule.value);
      if (rightTs === null) return true;
      return leftTs > rightTs;
    }

    if (rule.operator === 'between') {
      const { from, to } = getBetweenBounds(rule.value);
      const fromTs = toTimestamp(from);
      const toTs = toTimestamp(to);
      if (fromTs === null || toTs === null) return true;
      return leftTs >= fromTs && leftTs <= toTs;
    }

    // Fallback to eq/neq against date-key (more useful than raw timestamp equality)
    if (rule.operator === 'eq')
      return toLocalDateKey(leftTs) === toLocalDateKey(toTimestamp(rule.value) ?? leftTs);
    if (rule.operator === 'neq')
      return toLocalDateKey(leftTs) !== toLocalDateKey(toTimestamp(rule.value) ?? leftTs);
  }

  // Number
  if (field.type === 'number') {
    const left = toNumber(value);
    if (left === null) return false;

    if (rule.operator === 'eq') return left === toNumber(rule.value);
    if (rule.operator === 'neq') return left !== toNumber(rule.value);
    if (rule.operator === 'gt') return left > (toNumber(rule.value) ?? left);
    if (rule.operator === 'gte') return left >= (toNumber(rule.value) ?? left);
    if (rule.operator === 'lt') return left < (toNumber(rule.value) ?? left);
    if (rule.operator === 'lte') return left <= (toNumber(rule.value) ?? left);
    if (rule.operator === 'between') {
      const { from, to } = getBetweenBounds(rule.value);
      const fromN = toNumber(from);
      const toN = toNumber(to);
      if (fromN === null || toN === null) return true;
      return left >= fromN && left <= toN;
    }
  }

  // Enum/Status/Text fallback
  const leftText = normalizeText(value);

  switch (rule.operator) {
    case 'eq':
      return leftText === normalizeText(rule.value);
    case 'neq':
      return leftText !== normalizeText(rule.value);
    case 'contains':
      return leftText.includes(normalizeText(rule.value));
    case 'not_contains':
      return !leftText.includes(normalizeText(rule.value));
    case 'starts_with':
      return leftText.startsWith(normalizeText(rule.value));
    case 'ends_with':
      return leftText.endsWith(normalizeText(rule.value));
    case 'in': {
      const list = Array.isArray(rule.value) ? rule.value : [];
      return list.some((v) => leftText === normalizeText(v));
    }
    case 'not_in': {
      const list = Array.isArray(rule.value) ? rule.value : [];
      return !list.some((v) => leftText === normalizeText(v));
    }
    default:
      return true;
  }
}

export function applyRuleFilterStateV1<Row>(
  rows: Row[],
  state: RuleFilterStateV1 | undefined,
  fieldsById: Map<string, RuleFilterFieldDef<Row>>,
): Row[] {
  if (!state || !Array.isArray(state.rules) || state.rules.length === 0) return rows;

  const activeRules = state.rules.filter((rule) => {
    const field = fieldsById.get(rule.fieldId);
    return isRuleActive(rule, field);
  });

  if (activeRules.length === 0) return rows;

  return rows.filter((row) => {
    return activeRules.every((rule) => {
      const field = fieldsById.get(rule.fieldId);
      return evaluateRuleV1(rule, row, field);
    });
  });
}
