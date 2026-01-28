'use client';

import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { Flex, Skeleton, Text, type TextSize, VisuallyHidden } from '@/components/ui';

interface IdCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
  size?: TextSize;
  underlinedLink?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}

function IdCell({ value, render, size = '3xsmall', underlinedLink, onClick }: IdCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  const displayValue =
    typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint'
      ? String(value)
      : '';

  const textContent = (
    <>
      {displayValue}{' '}
      <VisuallyHidden>
        {underlinedLink &&
          (onClick ? (
            <IconArrowRight className='underlinedLinkIcon' />
          ) : (
            <IconArrowUpRight className='underlinedLinkIcon' />
          ))}
      </VisuallyHidden>
    </>
  );

  // If onClick is provided, wrap only the text in a clickable element
  if (onClick && underlinedLink) {
    return (
      <Flex
        align='center'
        wrap='nowrap'
        onClick={(e: React.MouseEvent) => {
          onClick(e);
          e.stopPropagation();
        }}
        style={{ cursor: 'pointer' }}
        asChild
      >
        <Text
          as='span'
          size={size}
          className={clsx('data-cell__id', 'data-cell--underlined-link')}
          title={displayValue}
        >
          {textContent}
        </Text>
      </Flex>
    );
  }

  return (
    <Text
      as='span'
      size={size}
      className={clsx('data-cell__id', underlinedLink && 'data-cell--underlined-link')}
      title={displayValue}
    >
      {textContent}
    </Text>
  );
}

export function IdCellSkeleton() {
  return (
    <Skeleton
      style={{
        width: '40px',
        height: '14px',
        borderRadius: '4px',
        margin: '0 auto',
      }}
    />
  );
}

export default IdCell;
