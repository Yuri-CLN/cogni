'use client';

import React from 'react';
import { Badge } from '@/components/ui';
import type { BadgeColor, BadgeVariant } from '@/components/ui/Badge/Badge';

interface BadgeCellProps {
  value?: unknown;
  variant?: BadgeVariant | string;
  size?: 'xsmall' | 'small' | 'medium' | 'large';
  color?: BadgeColor;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  highContrast?: boolean;
  render?: () => React.ReactNode;
}

function BadgeCell({
  value,
  variant = 'surface',
  size = 'small',
  color = 'default',
  startIcon,
  endIcon,
  highContrast,
  render,
}: BadgeCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  if (value === null || value === undefined) {
    return null;
  }

  const safeVariant: BadgeVariant =
    typeof variant === 'string' &&
    (['contained', 'soft', 'surface', 'outlined', 'dashed', 'ghost', 'solid'] as const).includes(
      variant as BadgeVariant,
    )
      ? (variant as BadgeVariant)
      : 'surface';

  return (
    <Badge
      variant={safeVariant}
      size={size}
      color={color}
      startIcon={startIcon}
      endIcon={endIcon}
      highContrast={highContrast}
      className='data-cell__badge'
    >
      {typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'bigint' ||
      typeof value === 'boolean'
        ? String(value)
        : ''}
    </Badge>
  );
}

export default BadgeCell;
