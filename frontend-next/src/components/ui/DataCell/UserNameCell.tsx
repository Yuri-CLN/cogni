'use client';

import { IconArrowRight } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import { Avatar, Flex, Skeleton, Text } from '@/components/ui';

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

interface UserNameCellProps {
  value?: unknown;
  truncate?: boolean;
  render?: () => React.ReactNode;
  underlinedLink?: boolean;
  user?: {
    id?: string | number;
    first_name?: string;
    last_name?: string;
    name?: string;
    email?: string;
    avatar?: string;
    photo_url?: string;
  };
  avatar?: string;
  showAvatar?: boolean;
}

function UserNameCell({
  value,
  truncate = true,
  render,
  underlinedLink,
  user,
  avatar,
  showAvatar = false,
}: UserNameCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Determine if we should show avatar
  const shouldShowAvatar = showAvatar || !!user || !!avatar;

  // Extract user data
  const userData: UserNameCellProps['user'] | null =
    user ?? (isRecord(value) ? (value as UserNameCellProps['user']) : null);

  const avatarSrc = avatar || userData?.avatar || userData?.photo_url;
  const name = userData?.name || (typeof value === 'string' ? value : '');
  const firstName = userData?.first_name || '';
  const lastName = userData?.last_name || '';

  const displayValue =
    name ||
    (typeof value === 'string' ? value : '') ||
    `${firstName} ${lastName}`.trim() ||
    'Unknown';

  // Generate initials for avatar fallback
  const initials =
    firstName && lastName
      ? `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase()
      : displayValue.slice(0, 2).toUpperCase();

  // Render with avatar
  if (shouldShowAvatar) {
    const nameContent = (
      <span
        style={{
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          minWidth: 0,
          flex: 1,
        }}
        title={displayValue}
        className={clsx('data-cell__user-name', underlinedLink && 'data-cell--underlined-link')}
      >
        <Text as='span' size='2xsmall' weight='medium' style={{ display: 'inline' }}>
          {displayValue} {underlinedLink && <IconArrowRight className='underlinedLinkIcon' />}
        </Text>
      </span>
    );

    return (
      <Flex align='center' gap='2' style={{ minWidth: 0, width: '100%' }}>
        <Avatar
          variant='surface'
          src={avatarSrc}
          alt={displayValue}
          size='small'
          style={{ flexShrink: 0 }}
        >
          {initials}
        </Avatar>
        {truncate ? (
          nameContent
        ) : (
          <Text size='2xsmall' weight='medium'>
            {displayValue}
          </Text>
        )}
      </Flex>
    );
  }

  // Render without avatar (original behavior)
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
        title={displayValue}
        className={clsx('data-cell__user-name', underlinedLink && 'data-cell--underlined-link')}
      >
        <Text as='span' size='2xsmall' weight='medium' style={{ display: 'inline' }}>
          {displayValue} {underlinedLink && <IconArrowRight className='underlinedLinkIcon' />}
        </Text>
      </span>
    );
  }

  return (
    <Text
      as='span'
      size='2xsmall'
      className={clsx('data-cell__user-name', underlinedLink && 'data-cell--underlined-link')}
      weight='medium'
      truncate={truncate}
      title={truncate ? displayValue : undefined}
    >
      {displayValue} {underlinedLink && <IconArrowRight className='underlinedLinkIcon' />}
    </Text>
  );
}

export function UserNameCellSkeleton({ showAvatar = false }: { showAvatar?: boolean }) {
  if (showAvatar) {
    return (
      <Flex align='center' gap='2'>
        <Skeleton style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
        <Skeleton style={{ width: '120px', height: '14px', borderRadius: '4px' }} />
      </Flex>
    );
  }
  return <Skeleton style={{ width: '200px', height: '16px', borderRadius: '4px' }} />;
}

export default UserNameCell;
