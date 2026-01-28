'use client';

import React from 'react';
import { Skeleton, StatusChip, Text } from '@/components/ui';
import type { BadgeColor, BadgeVariant } from '@/components/ui/Badge/Badge';
import type { EntityType } from '@/components/ui/StatusChip';

interface StatusCellProps {
  value?: unknown;
  entityType?: EntityType;
  status?: string;
  render?: () => React.ReactNode;
  // Allow override of StatusChip props
  color?: BadgeColor;
  variant?: BadgeVariant;
  size?: 'xsmall' | 'small' | 'medium' | 'large';
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  label?: string;
  className?: string;
}

function StatusCell({
  value,
  entityType,
  status,
  render,
  color,
  variant,
  size = 'small',
  startIcon,
  endIcon,
  label,
  className,
}: StatusCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Determine status from value or prop
  const finalStatus =
    status ??
    (typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'bigint' ||
    typeof value === 'boolean'
      ? String(value)
      : undefined);

  if (!finalStatus || (typeof finalStatus === 'string' && finalStatus.trim() === '')) {
    return (
      <Text size='2xsmall' color='gray' className='data-cell__status'>
        —
      </Text>
    );
  }

  return (
    <div style={{ display: 'inline-flex', width: 'auto' }}>
      <StatusChip
        entityType={entityType}
        status={finalStatus}
        color={color}
        variant={variant}
        size={size}
        startIcon={startIcon}
        endIcon={endIcon}
        label={label}
        className={className}
      />
    </div>
  );
}

export default StatusCell;

export function StatusCellSkeleton() {
  return (
    <Skeleton
      style={{
        width: '80px',
        minWidth: 16,
        height: 20,
        borderRadius: '6px',
      }}
    />
  );
}
