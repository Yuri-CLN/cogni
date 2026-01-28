'use client';

import React from 'react';
import { Badge, Skeleton, Text } from '@/components/ui';
import type { BadgeColor } from '@/components/ui/Badge/Badge';

interface RoleCellProps {
  value?: unknown;
  color?: BadgeColor | string;
  render?: () => React.ReactNode;
}

function RoleCell({ value, color, render }: RoleCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Handle empty values (null, undefined, empty string)
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return (
      <Text size='2xsmall' color='gray' className='data-cell__role'>
        —
      </Text>
    );
  }

  const role = typeof value === 'string' ? value : '';
  if (!role.trim()) {
    return (
      <Text size='2xsmall' color='gray' className='data-cell__role'>
        —
      </Text>
    );
  }

  // Determine color based on role if not provided
  let badgeColor: BadgeColor = typeof color === 'string' ? (color as BadgeColor) : color || 'gray';
  if (!color) {
    const roleLower = role.toLowerCase();
    if (roleLower.includes('project manager')) {
      badgeColor = 'teal';
    } else if (roleLower.includes('client')) {
      badgeColor = 'green';
    } else if (roleLower.includes('account manager')) {
      badgeColor = 'orange';
    } else {
      badgeColor = 'teal';
    }
  }

  return (
    <Badge variant='surface' size='small' color={badgeColor} className='data-cell__role'>
      {role}
    </Badge>
  );
}

export function RoleCellSkeleton() {
  return <Skeleton style={{ width: '100px', height: '20px', borderRadius: '4px' }} />;
}

export default RoleCell;
