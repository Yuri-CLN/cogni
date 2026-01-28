'use client';

import { IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import React, { useMemo } from 'react';
import type { RuleFilterOperator, RuleFilterStateV1 } from '../types';
import type { RuleFilterFieldDef } from './adapter';
import { Badge, Button, Flex, Text } from '@/components/ui';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object';
}

function toComparableString(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  return '';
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

function toDayjsInput(raw: unknown): string | number | Date | dayjs.Dayjs | undefined {
  if (raw === null || raw === undefined) return undefined;
  if (typeof raw === 'string' || typeof raw === 'number') return raw;
  if (raw instanceof Date) return raw;
  if (dayjs.isDayjs(raw)) return raw;
  return undefined;
}

function operatorLabel(op: RuleFilterOperator): string {
  switch (op) {
    case 'eq':
      return 'is';
    case 'neq':
      return 'is not';
    case 'contains':
      return 'contains';
    case 'not_contains':
      return 'does not contain';
    case 'starts_with':
      return 'starts with';
    case 'ends_with':
      return 'ends with';
    case 'in':
      return 'is any of';
    case 'not_in':
      return 'is none of';
    case 'gt':
      return '>';
    case 'gte':
      return '≥';
    case 'lt':
      return '<';
    case 'lte':
      return '≤';
    case 'between':
      return 'between';
    case 'is_empty':
      return 'is empty';
    case 'is_not_empty':
      return 'is not empty';
    case 'is_true':
      return 'is true';
    case 'is_false':
      return 'is false';
    case 'before':
      return 'before';
    case 'after':
      return 'after';
    case 'on':
      return 'on';
    default:
      return op;
  }
}

function formatBetween(value: unknown): string {
  const { from, to } = getBetweenBounds(value);
  const left = toComparableString(from);
  const right = toComparableString(to);
  if (!left && !right) return '';
  return `${left} – ${right}`;
}

function formatDateLike(
  field: RuleFilterFieldDef<unknown>,
  operator: RuleFilterOperator,
  raw: unknown,
): string {
  if (raw === undefined || raw === null || raw === '') return '';

  const input = toDayjsInput(raw);
  if (!input) return '';
  const d = dayjs(input);
  if (!d.isValid()) return toComparableString(raw);

  const isOn = operator === 'on';
  if (field.type === 'date' || isOn) {
    return d.format('MMM D, YYYY');
  }
  return d.format('MMM D, YYYY h:mm A');
}

function formatValue(
  field: RuleFilterFieldDef<unknown> | undefined,
  operator: RuleFilterOperator,
  value: unknown,
): string {
  if (!field) return '';
  if (
    operator === 'is_empty' ||
    operator === 'is_not_empty' ||
    operator === 'is_true' ||
    operator === 'is_false'
  ) {
    return '';
  }

  if (operator === 'between') {
    if (field.type === 'date' || field.type === 'datetime') {
      const { from, to } = getBetweenBounds(value);
      const left = formatDateLike(field, operator, from);
      const right = formatDateLike(field, operator, to);
      if (!left && !right) return '';
      return `${left} – ${right}`.trim();
    }
    return formatBetween(value);
  }

  if (field.type === 'date' || field.type === 'datetime') {
    if (operator === 'on' || operator === 'before' || operator === 'after') {
      return formatDateLike(field, operator, value);
    }
  }

  if (operator === 'in' || operator === 'not_in') {
    const list = Array.isArray(value) ? value : [];
    if (list.length === 0) return '';
    const labels = list.map((v) => {
      const vKey = toComparableString(v);
      const opt = vKey ? field.options?.find((o) => o.value === vKey) : undefined;
      return opt?.label ?? vKey;
    });
    const max = 3;
    return labels.length > max
      ? `${labels.slice(0, max).join(', ')} +${labels.length - max}`
      : labels.join(', ');
  }

  const valueKey = toComparableString(value);
  const opt = valueKey ? field.options?.find((o) => o.value === valueKey) : undefined;
  return opt?.label ?? valueKey;
}

export function RuleFilterChipsV1<Row>(props: {
  fields: RuleFilterFieldDef<Row>[];
  state: RuleFilterStateV1;
  onRemoveRule: (ruleId: string) => void;
  onClearAll?: () => void;
}) {
  const { fields, state, onRemoveRule, onClearAll } = props;

  const fieldsById = useMemo(() => new Map(fields.map((f) => [f.id, f])), [fields]);

  if (!state.rules.length) return null;

  return (
    <Flex gap='2' wrap='wrap' align='center' className='data-table-filter-chips' mt='2'>
      <Text size='3xsmall' weight='medium' color='textPrimary'>
        Active Filters:{' '}
      </Text>

      {state.rules.map((rule) => {
        const field = fieldsById.get(rule.fieldId);
        const label = field ? field.label : 'Unknown field';
        const chip = `${label} ${operatorLabel(rule.operator)} ${formatValue(field as unknown as RuleFilterFieldDef<unknown> | undefined, rule.operator, rule.value) || '" "'}`;
        console.log('rule.value: ', rule);

        return (
          <Badge
            key={rule.id}
            size='small'
            color='default'
            variant='contained'
            endIcon={
              <Button
                isIconOnly
                variant='ghost'
                color='primary'
                size='xsmall'
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveRule(rule.id);
                }}
                aria-label={`Remove ${label} filter`}
              >
                <IconX />
              </Button>
            }
          >
            {chip}
          </Badge>
        );
      })}

      {onClearAll && (
        <Button
          variant='ghost'
          ml='2'
          size='xsmall'
          color='error'
          onClick={(e) => {
            e.stopPropagation();
            onClearAll();
          }}
        >
          Clear all
        </Button>
      )}
    </Flex>
  );
}
