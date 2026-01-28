'use client';

import { IconTypography } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { Skeleton, Text, Tooltip } from '@/components/ui';
import { formatWordCountCompact } from '@/utils/wordCountUtils';

interface WordsCountCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
  isHuge?: boolean;
  showIcon?: boolean;
}

function WordsCountCell({ value, render, isHuge = false, showIcon }: WordsCountCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  if (value === null || value === undefined) {
    return (
      <Text
        size={isHuge ? 'large' : '1'}
        color='gray'
        className={clsx('data-cell__words-count', isHuge && 'data-cell__words-count--huge')}
      >
        —
      </Text>
    );
  }

  const wordCount = typeof value === 'number' ? value : Number(value);

  if (isNaN(wordCount)) {
    return (
      <Text
        size={isHuge ? 'large' : '1'}
        color='gray'
        className={clsx('data-cell__words-count', isHuge && 'data-cell__words-count--huge')}
      >
        —
      </Text>
    );
  }

  const compactFormat = formatWordCountCompact(wordCount);
  const exactFormat = wordCount.toLocaleString();

  // Show tooltip only if compact format differs from exact format (i.e., for large numbers)
  const showTooltip = wordCount >= 10;

  const flexClassName = clsx('data-cell__words-count', isHuge && 'data-cell__words-count--huge');
  const textClassName = clsx('data-cell__words-count', isHuge && 'data-cell__words-count--huge');

  if (showTooltip) {
    return (
      <Tooltip content={`${exactFormat} words`}>
        <Text
          size={isHuge ? 'medium' : '2xsmall'}
          weight={isHuge ? 'medium' : undefined}
          className={flexClassName}
        >
          {showIcon && <IconTypography />}

          <span className={textClassName}>{compactFormat}</span>
        </Text>
      </Tooltip>
    );
  }

  return (
    <Text
      size={isHuge ? 'medium' : '2xsmall'}
      weight={isHuge ? 'medium' : undefined}
      style={{ cursor: 'help' }}
      className={flexClassName}
    >
      {showIcon && <IconTypography />}
      <span className={textClassName}>{compactFormat}</span>
    </Text>
  );
}

export function WordsCountCellSkeleton() {
  return <Skeleton style={{ width: '50px', height: '14px', borderRadius: '4px' }} />;
}

export default WordsCountCell;
