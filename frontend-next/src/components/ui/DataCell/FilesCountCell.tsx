'use client';

import clsx from 'clsx';
import React from 'react';
import { IconFileText } from '@tabler/icons-react';
import { Flex, Skeleton, Text } from '@/components/ui';

interface FilesCountCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
  isHuge?: boolean;
  showIcon?: boolean;
}

function FilesCountCell({ value, render, isHuge = false, showIcon }: FilesCountCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  if (value === null || value === undefined) {
    return (
      <Text
        size={isHuge ? 'large' : '1'}
        color='gray'
        className={clsx('data-cell__files-count', isHuge && 'data-cell__files-count--huge')}
      >
        —
      </Text>
    );
  }

  const fileCount = typeof value === 'number' ? value : Number(value);

  if (isNaN(fileCount)) {
    return (
      <Text
        size={isHuge ? 'large' : '1'}
        color='gray'
        className={clsx('dataz-cell__files-count', isHuge && 'data-cell__files-count--huge')}
      >
        —
      </Text>
    );
  }

  const displayValue = fileCount.toLocaleString();

  return (
    <Text
      size={isHuge ? 'medium' : '2xsmall'}
      weight={isHuge ? 'medium' : undefined}
      className={clsx('data-cell__files-count', isHuge && 'data-cell__files-count--huge')}
    >
      {showIcon && <IconFileText />}
      <span className='data-cell__files-count-number'>{displayValue}</span>
    </Text>
  );
}

export function FilesCountCellSkeleton() {
  return (
    <Flex align='center' gap='1'>
      <Skeleton style={{ width: '12px', height: '12px', borderRadius: '2px' }} />
      <Skeleton style={{ width: '30px', height: '14px', borderRadius: '4px' }} />
    </Flex>
  );
}

export default FilesCountCell;
