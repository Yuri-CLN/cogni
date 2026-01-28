'use client';

import { IconFilter, IconPlus, IconSearch, IconX } from '@tabler/icons-react';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { RuleFilterOperator, RuleFilterRule, RuleFilterStateV1 } from '../types';
import type { RuleFilterFieldDef } from './adapter';
import {
  Button,
  Card,
  EmptyContent,
  Flex,
  Grid,
  LanguageMultiSelect,
  LanguageSelect,
  MultiSelect,
  Popover,
  Select,
  Text,
  TextField,
  VisuallyHidden,
} from '@/components/ui';
import type { TextFieldType } from '@/components/ui/TextField/TextField';

type OperatorOption = {
  value: RuleFilterOperator;
  label: string;
  requiresValue: boolean;
  kind: 'single' | 'between' | 'multi' | 'none';
};

function createId(prefix: string): string {
  try {
    return `${prefix}_${crypto.randomUUID()}`;
  } catch {
    return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }
}

function getOperatorOptions(type: RuleFilterFieldDef['type']): OperatorOption[] {
  const commonEmpty: OperatorOption[] = [
    { value: 'is_empty', label: 'is empty', requiresValue: false, kind: 'none' },
    { value: 'is_not_empty', label: 'is not empty', requiresValue: false, kind: 'none' },
  ];

  switch (type) {
    case 'text':
      return [
        { value: 'contains', label: 'contains', requiresValue: true, kind: 'single' },
        { value: 'not_contains', label: 'does not contain', requiresValue: true, kind: 'single' },
        { value: 'eq', label: 'is', requiresValue: true, kind: 'single' },
        { value: 'neq', label: 'is not', requiresValue: true, kind: 'single' },
        { value: 'starts_with', label: 'starts with', requiresValue: true, kind: 'single' },
        { value: 'ends_with', label: 'ends with', requiresValue: true, kind: 'single' },
        ...commonEmpty,
      ];
    case 'number':
      return [
        { value: 'eq', label: '=', requiresValue: true, kind: 'single' },
        { value: 'neq', label: '≠', requiresValue: true, kind: 'single' },
        { value: 'gt', label: '>', requiresValue: true, kind: 'single' },
        { value: 'gte', label: '≥', requiresValue: true, kind: 'single' },
        { value: 'lt', label: '<', requiresValue: true, kind: 'single' },
        { value: 'lte', label: '≤', requiresValue: true, kind: 'single' },
        { value: 'between', label: 'between', requiresValue: true, kind: 'between' },
        ...commonEmpty,
      ];
    case 'date':
    case 'datetime':
      return [
        { value: 'on', label: 'on', requiresValue: true, kind: 'single' },
        { value: 'before', label: 'before', requiresValue: true, kind: 'single' },
        { value: 'after', label: 'after', requiresValue: true, kind: 'single' },
        { value: 'between', label: 'between', requiresValue: true, kind: 'between' },
        ...commonEmpty,
      ];
    case 'boolean':
      return [
        { value: 'is_true', label: 'is true', requiresValue: false, kind: 'none' },
        { value: 'is_false', label: 'is false', requiresValue: false, kind: 'none' },
        ...commonEmpty,
      ];
    case 'enum':
    case 'status':
    case 'tags':
    case 'user':
    case 'project':
      return [
        { value: 'eq', label: 'is', requiresValue: true, kind: 'single' },
        { value: 'neq', label: 'is not', requiresValue: true, kind: 'single' },
        { value: 'in', label: 'is any of', requiresValue: true, kind: 'multi' },
        { value: 'not_in', label: 'is none of', requiresValue: true, kind: 'multi' },
        ...commonEmpty,
      ];
    default:
      return [
        { value: 'eq', label: 'is', requiresValue: true, kind: 'single' },
        { value: 'neq', label: 'is not', requiresValue: true, kind: 'single' },
        ...commonEmpty,
      ];
  }
}

function getDefaultOperator(type: RuleFilterFieldDef['type']): RuleFilterOperator {
  const ops = getOperatorOptions(type);
  return ops[0]?.value ?? 'eq';
}

function normalizeMultiValueInput(input: string): string[] {
  return input
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

export function RuleBuilderFilterV1<Row>(props: {
  fields: RuleFilterFieldDef<Row>[];
  state: RuleFilterStateV1;
  onChange: (state: RuleFilterStateV1) => void;
  buttonLabel?: string;
}) {
  const { fields, state, onChange, buttonLabel = 'Filter' } = props;
  const fieldsById = useMemo(() => new Map(fields.map((f) => [f.id, f])), [fields]);

  const textDebounceRef = useRef<Map<string, number>>(new Map());
  const [textDrafts, setTextDrafts] = useState<Record<string, string>>({});

  const fieldOptions = useMemo(() => {
    return fields.map((f) => ({
      value: f.id,
      label: f.hidden ? `${f.label} (Hidden)` : f.label,
    }));
  }, [fields]);

  const hasRules = state.rules.length > 0;

  const addRule = useCallback(() => {
    const firstField = fields[0];
    if (!firstField) return;

    const newRule: RuleFilterRule = {
      id: createId('rule'),
      fieldId: firstField.id,
      operator: getDefaultOperator(firstField.type),
      value: undefined,
    };

    onChange({ version: 1, rules: [...state.rules, newRule] });
  }, [fields, onChange, state.rules]);

  const removeRule = useCallback(
    (ruleId: string) => {
      onChange({ version: 1, rules: state.rules.filter((r) => r.id !== ruleId) });
    },
    [onChange, state.rules],
  );

  const clearAll = useCallback(() => {
    onChange({ version: 1, rules: [] });
  }, [onChange]);

  const updateRule = useCallback(
    (ruleId: string, patch: Partial<RuleFilterRule>) => {
      onChange({
        version: 1,
        rules: state.rules.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)),
      });
    },
    [onChange, state.rules],
  );

  const handleFieldChange = useCallback(
    (rule: RuleFilterRule, nextFieldId: string) => {
      const field = fieldsById.get(nextFieldId);
      const nextOperator = field ? getDefaultOperator(field.type) : rule.operator;
      updateRule(rule.id, { fieldId: nextFieldId, operator: nextOperator, value: undefined });
      setTextDrafts((prev) => {
        const { [rule.id]: _, ...rest } = prev;
        return rest;
      });
    },
    [fieldsById, updateRule],
  );

  const handleOperatorChange = useCallback(
    (rule: RuleFilterRule, nextOperator: RuleFilterOperator) => {
      updateRule(rule.id, { operator: nextOperator, value: undefined });
      setTextDrafts((prev) => {
        const { [rule.id]: _, ...rest } = prev;
        return rest;
      });
    },
    [updateRule],
  );

  const scheduleTextCommit = useCallback(
    (ruleId: string, nextValue: string) => {
      const timers = textDebounceRef.current;
      const prev = timers.get(ruleId);
      if (prev) window.clearTimeout(prev);

      const t = window.setTimeout(() => {
        updateRule(ruleId, { value: nextValue });
        timers.delete(ruleId);
      }, 200);

      timers.set(ruleId, t);
    },
    [updateRule],
  );

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant='outlined' size='small' startIcon={<IconFilter />}>
          {buttonLabel}
          {hasRules ? ` (${state.rules.length})` : ''}
        </Button>
      </Popover.Trigger>
      <Popover.Content
        align='start'
        side='bottom'
        // width={460}
        minWidth={460}
        maxWidth='min(80vw, 560px)'
        className='rule-filter-popover'
      >
        <Flex direction='column' gap='3'>
          <Flex align='center' justify='between' gap='2'>
            <Text size='small' weight='medium'>
              Rules (AND)
            </Text>
            <Button
              variant='ghost'
              size='xsmall'
              color='error'
              aria-label='Clear all'
              disabled={!hasRules}
              onClick={clearAll}
              title='Clear all'
              // startIcon={<IconX />}
            >
              Reset Filters
            </Button>
          </Flex>

          {state.rules.length === 0 ? (
            <VisuallyHidden>
              <EmptyContent
                size='small'
                style={{ minHeight: 0, padding: 10 }}
                description={
                  <Flex as='span' align='center' gap='2' justify='center'>
                    <IconSearch /> No rules yet. Add a rule to start filtering.
                  </Flex>
                }
              />
            </VisuallyHidden>
          ) : (
            <Flex direction='column' gap='2'>
              {state.rules.map((rule) => {
                const field = fieldsById.get(rule.fieldId);
                const operatorOptions = getOperatorOptions(field?.type ?? 'text');
                const operator =
                  operatorOptions.find((o) => o.value === rule.operator) ?? operatorOptions[0];

                const isUnknownField = !field;
                const fieldValue = isUnknownField ? '' : rule.fieldId;

                const operatorSelectOptions = operatorOptions.map((o) => ({
                  value: o.value,
                  label: o.label,
                }));

                const renderValueInput = () => {
                  if (!field) return null;
                  if (operator.kind === 'none') return null;

                  const inputType: TextFieldType =
                    field.type === 'number'
                      ? 'number'
                      : field.type === 'date'
                        ? 'date'
                        : field.type === 'datetime'
                          ? 'datetime-local'
                          : 'text';

                  // Select / MultiSelect for enum/status when options exist
                  const hasOptions = Array.isArray(field.options) && field.options.length > 0;
                  const isSelectable =
                    field.type === 'enum' || field.type === 'status' || field.type === 'tags';

                  if (operator.kind === 'multi') {
                    if (field.uiKind === 'language') {
                      const selected = Array.isArray(rule.value) ? rule.value.map(String) : [];
                      return (
                        <LanguageMultiSelect
                          size='small'
                          placeholder='Select languages...'
                          value={selected}
                          onValueChange={(values) => updateRule(rule.id, { value: values })}
                        />
                      );
                    }

                    if (hasOptions && isSelectable) {
                      const selected = Array.isArray(rule.value) ? rule.value.map(String) : [];
                      return (
                        <MultiSelect
                          size='small'
                          placeholder='Select...'
                          options={field.options ?? []}
                          value={selected}
                          onValueChange={(values) => updateRule(rule.id, { value: values })}
                        />
                      );
                    }

                    return (
                      <TextField
                        size='small'
                        placeholder='Comma-separated values'
                        value={
                          Array.isArray(rule.value)
                            ? rule.value.join(', ')
                            : typeof rule.value === 'string'
                              ? rule.value
                              : ''
                        }
                        onChange={(e) =>
                          updateRule(rule.id, { value: normalizeMultiValueInput(e.target.value) })
                        }
                      />
                    );
                  }

                  if (operator.kind === 'between') {
                    const from =
                      rule.value && typeof rule.value === 'object' && 'from' in rule.value
                        ? typeof (rule.value as any).from === 'string' ||
                          typeof (rule.value as any).from === 'number'
                          ? ((rule.value as any).from as string | number)
                          : ''
                        : '';
                    const to =
                      rule.value && typeof rule.value === 'object' && 'to' in rule.value
                        ? typeof (rule.value as any).to === 'string' ||
                          typeof (rule.value as any).to === 'number'
                          ? ((rule.value as any).to as string | number)
                          : ''
                        : '';

                    return (
                      <Flex gap='2' align='center'>
                        <TextField
                          size='small'
                          type={inputType}
                          placeholder='From'
                          value={from}
                          onChange={(e) =>
                            updateRule(rule.id, { value: { from: e.target.value, to } })
                          }
                        />
                        <Text size='xsmall' color='secondary'>
                          —
                        </Text>
                        <TextField
                          size='small'
                          type={inputType}
                          placeholder='To'
                          value={to}
                          onChange={(e) =>
                            updateRule(rule.id, { value: { from, to: e.target.value } })
                          }
                        />
                      </Flex>
                    );
                  }

                  // Single-value
                  if (
                    hasOptions &&
                    isSelectable &&
                    (operator.value === 'eq' || operator.value === 'neq')
                  ) {
                    return (
                      <Select
                        size='small'
                        placeholder='Select...'
                        options={field.options ?? []}
                        value={typeof rule.value === 'string' ? rule.value : ''}
                        onValueChange={(v) => updateRule(rule.id, { value: v })}
                        allowEmpty
                        emptyOptionLabel='—'
                      />
                    );
                  }

                  // Language single-select (variant-only mode)
                  if (
                    field.uiKind === 'language' &&
                    (operator.value === 'eq' || operator.value === 'neq')
                  ) {
                    return (
                      <LanguageSelect
                        size='small'
                        placeholder='Select language...'
                        value={typeof rule.value === 'string' ? rule.value : ''}
                        onValueChange={(v) => updateRule(rule.id, { value: v })}
                        allowEmpty
                        emptyOptionLabel='—'
                      />
                    );
                  }

                  // Text debounce (only for text-like)
                  const isTextInput =
                    field.type === 'text' &&
                    (operator.value === 'contains' ||
                      operator.value === 'not_contains' ||
                      operator.value === 'starts_with' ||
                      operator.value === 'ends_with' ||
                      operator.value === 'eq' ||
                      operator.value === 'neq');

                  if (isTextInput) {
                    const draft =
                      textDrafts[rule.id] ?? (typeof rule.value === 'string' ? rule.value : '');
                    return (
                      <TextField
                        size='small'
                        placeholder='Value...'
                        value={draft}
                        onChange={(e) => {
                          const next = e.target.value;
                          setTextDrafts((prev) => ({ ...prev, [rule.id]: next }));
                          scheduleTextCommit(rule.id, next);
                        }}
                      />
                    );
                  }

                  return (
                    <TextField
                      size='small'
                      type={inputType}
                      placeholder={
                        field.type === 'user' || field.type === 'project'
                          ? 'Enter ID...'
                          : 'Value...'
                      }
                      value={
                        typeof rule.value === 'string' || typeof rule.value === 'number'
                          ? rule.value
                          : ''
                      }
                      onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                    />
                  );
                };

                return (
                  <Card
                    key={rule.id}
                    size='xsmall'
                    style={{ '--card-padding': 'var(--space-1)' }}
                    variant='soft'
                    color='secondary'
                  >
                    <Grid
                      gap='2'
                      style={{
                        gridTemplateColumns: 'auto auto 1fr auto',
                        flexShrink: 1,
                        alignItems: 'center',
                        display: 'grid',
                        width: '100%',
                      }}
                    >
                      <Select
                        size='small'
                        placeholder='Select field...'
                        options={fieldOptions}
                        value={fieldValue}
                        onValueChange={(v) => handleFieldChange(rule, v)}
                        allowEmpty
                        emptyValue=''
                        emptyOptionLabel={isUnknownField ? 'Unknown field' : '—'}
                      />

                      <Select
                        size='small'
                        placeholder='Operator...'
                        options={operatorSelectOptions}
                        value={rule.operator}
                        onValueChange={(v) => handleOperatorChange(rule, v as RuleFilterOperator)}
                      />

                      <Flex>{renderValueInput()}</Flex>

                      <Flex justify='end' pr='1'>
                        <Button
                          variant='text'
                          size='xsmall'
                          isIconOnly
                          color='error'
                          aria-label='Remove rule'
                          onClick={() => removeRule(rule.id)}
                          title='Remove rule'
                        >
                          <IconX />
                        </Button>
                      </Flex>
                    </Grid>
                  </Card>
                );
              })}
            </Flex>
          )}

          <Flex justify='between' align='center'>
            <Button
              variant='outlined'
              size='small'
              startIcon={<IconPlus />}
              onClick={addRule}
              disabled={fields.length === 0}
            >
              Add rule
            </Button>

            <Text size='2xsmall' color='secondary'>
              Filtering is applied automatically
            </Text>
          </Flex>
        </Flex>
      </Popover.Content>
    </Popover.Root>
  );
}
