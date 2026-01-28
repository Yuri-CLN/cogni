'use client';

import { IconArrowRight } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { Skeleton, Text } from '@/components/ui';

interface OrganizationCellProps {
  value?: unknown;
  truncate?: boolean;
  render?: () => React.ReactNode;
  underlinedLink?: boolean;
  emptyText?: string; // Placeholder/empty state text when value is empty
}

function OrganizationCell({
  value,
  truncate = true,
  render,
  underlinedLink,
  emptyText,
}: OrganizationCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Handle both string and object formats
  let organizationName: string;

  if (!value) {
    organizationName = '';
  } else if (typeof value === 'string') {
    organizationName = value;
  } else if (typeof value === 'object' && value !== null) {
    // Check if it's an object with a name property
    const orgObj = value as { name?: string; [key: string]: unknown };
    organizationName = orgObj.name || '';
  } else {
    organizationName =
      typeof value === 'number' || typeof value === 'bigint' || typeof value === 'boolean'
        ? String(value)
        : '';
  }

  // If empty, show emptyText or default placeholder
  if (!organizationName || organizationName.trim() === '') {
    const displayEmptyText = emptyText || '—';
    if (truncate) {
      return (
        <span
          style={{
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '100%',
            minWidth: 0,
            width: '100%',
          }}
          title={displayEmptyText}
          className={clsx(
            'data-cell__organization',
            underlinedLink && 'data-cell--underlined-link',
          )}
        >
          <Text as='span' size='2xsmall' weight='medium' style={{ display: 'inline' }}>
            {displayEmptyText} {underlinedLink && <IconArrowRight className='underlinedLinkIcon' />}
          </Text>
        </span>
      );
    }

    return (
      <Text
        as='span'
        size='2xsmall'
        className={clsx('data-cell__organization', underlinedLink && 'data-cell--underlined-link')}
        weight='medium'
        truncate={truncate}
        title={truncate ? displayEmptyText : undefined}
      >
        {displayEmptyText} {underlinedLink && <IconArrowRight className='underlinedLinkIcon' />}
      </Text>
    );
  }

  // Wrap in container with truncate styles to ensure it works when wrapped in Link
  if (truncate) {
    return (
      <span
        style={{
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          minWidth: 0,
          width: '100%',
        }}
        title={organizationName}
        className={clsx('data-cell__organization', underlinedLink && 'data-cell--underlined-link')}
      >
        <Text as='span' size='2xsmall' weight='medium' style={{ display: 'inline' }}>
          {organizationName} {underlinedLink && <IconArrowRight className='underlinedLinkIcon' />}
        </Text>
      </span>
    );
  }

  return (
    <Text
      as='span'
      size='2xsmall'
      className={clsx('data-cell__organization', underlinedLink && 'data-cell--underlined-link')}
      weight='medium'
      truncate={truncate}
      title={truncate ? organizationName : undefined}
    >
      {organizationName} {underlinedLink && <IconArrowRight className='underlinedLinkIcon' />}
    </Text>
  );
}

export function OrganizationCellSkeleton() {
  return (
    <Skeleton
      style={{
        width: '120px',
        minWidth: 16,
        height: 16,
        borderRadius: '4px',
      }}
    />
  );
}

export default OrganizationCell;
