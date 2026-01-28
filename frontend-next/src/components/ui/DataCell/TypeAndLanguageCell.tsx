'use client';

import { IconArrowRight } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { Flex, Skeleton, Text } from '@/components/ui';
import { LanguageChip } from '@/components/ui/LanguageChip';
import { StatusChip } from '@/components/ui/StatusChip';

interface TypeAndLanguageCellProps {
  value?: unknown;
  assignment?: unknown;
  render?: () => React.ReactNode;
  className?: string;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function getLocaleCode(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (isRecord(value) && typeof value.code === 'string') return value.code;
  return undefined;
}

function getAssignmentTypeLabel(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (!isRecord(value)) return undefined;
  if (typeof value.value === 'string') return value.value;
  if (typeof value.name === 'string') return value.name;
  return undefined;
}

function TypeAndLanguageCell({ value, assignment, render, className }: TypeAndLanguageCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Extract fields either from explicit `assignment` or from `value` if it is object-like.
  const assignmentRecord: UnknownRecord | undefined = isRecord(assignment) ? assignment : undefined;
  const sourceLocaleRaw =
    assignmentRecord?.source_locale ?? (isRecord(value) ? value.source_locale : undefined);
  const targetLocaleRaw =
    assignmentRecord?.target_locale ?? (isRecord(value) ? value.target_locale : undefined);
  const assignmentTypeRaw =
    assignmentRecord?.assignment_type ?? (isRecord(value) ? value.assignment_type : undefined);

  if (!sourceLocaleRaw && !targetLocaleRaw && !assignmentTypeRaw) {
    return (
      <Text size='2xsmall' color='gray' className='data-cell__type-and-language'>
        —
      </Text>
    );
  }

  const sourceLocale = getLocaleCode(sourceLocaleRaw);
  const targetLocale = getLocaleCode(targetLocaleRaw);
  const assignmentType = getAssignmentTypeLabel(assignmentTypeRaw) ?? null;

  return (
    <div className={clsx('data-cell__type-and-language', className)}>
      {/* Left side: source locale + arrow (arrow is reserved to keep layout stable) */}
      <Flex align='center' gap='1' className='data-cell__type-and-language-left'>
        {sourceLocale ? (
          <LanguageChip localeCode={sourceLocale} size='xsmall' showTooltip={true} />
        ) : null}
        <span
          aria-hidden={true}
          className={clsx(
            'data-cell__type-and-language-arrow',
            !sourceLocale && 'data-cell__type-and-language-arrow--hidden',
          )}
        >
          <IconArrowRight />
        </span>
      </Flex>

      {/* Center: assignment type */}
      <Flex align='center' className='data-cell__type-and-language-center'>
        {assignmentType ? (
          <StatusChip
            entityType='assignment'
            status={assignmentType}
            size='xsmall'
            variant='surface'
          />
        ) : (
          <span aria-hidden={true} className='data-cell__type-and-language-center-placeholder' />
        )}
      </Flex>

      {/* Right side: arrow + target locale (arrow is reserved to keep layout stable) */}
      <Flex align='center' gap='1' className='data-cell__type-and-language-right'>
        <span
          aria-hidden={true}
          className={clsx(
            'data-cell__type-and-language-arrow',
            !targetLocale && 'data-cell__type-and-language-arrow--hidden',
          )}
        >
          <IconArrowRight />
        </span>
        {targetLocale ? (
          <LanguageChip localeCode={targetLocale} size='xsmall' showTooltip={true} />
        ) : null}
      </Flex>
    </div>
  );
}

export function TypeAndLanguageCellSkeleton() {
  return (
    <Flex gap='1' align='center' wrap='wrap'>
      <Skeleton style={{ width: '50px', height: '20px', borderRadius: '4px' }} />
      <Skeleton style={{ width: '8px', height: '8px', borderRadius: '50%' }} />
      <Skeleton style={{ width: '60px', height: '20px', borderRadius: '4px' }} />
      <Skeleton style={{ width: '8px', height: '8px', borderRadius: '50%' }} />
      <Skeleton style={{ width: '50px', height: '20px', borderRadius: '4px' }} />
    </Flex>
  );
}

export default TypeAndLanguageCell;
