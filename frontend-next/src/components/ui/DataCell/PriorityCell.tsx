'use client';

import React from 'react';
import type { TextSize } from '@/components/ui';
import { Skeleton } from '@/components/ui';
import { ProjectPriorityBadge } from '@/components/ui/ProjectPriorityBadge';

interface PriorityCellProps {
  value?: unknown;
  size?: 'small' | 'medium' | 'large' | TextSize;
  render?: () => React.ReactNode;
}

function PriorityCell({ value, size = 'medium', render }: PriorityCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  if (!value) {
    return null;
  }

  const priority = typeof value === 'string' ? value.toLowerCase() : '';
  if (!priority) {
    return null;
  }

  // Valid priority values: low, normal, high, urgent
  const validPriorities = ['low', 'normal', 'high', 'urgent'];
  const normalizedPriority = validPriorities.includes(priority) ? priority : 'normal';

  const safeSize: 'small' | 'medium' | 'large' =
    size === 'small' || size === 'medium' || size === 'large' ? size : 'medium';

  return (
    <div style={{ display: 'inline-flex', width: 'auto' }}>
      <ProjectPriorityBadge priority={normalizedPriority} size={safeSize} />
    </div>
  );
}

export function PriorityCellSkeleton() {
  return (
    <Skeleton
      style={{
        width: '70px',
        minWidth: 16,
        height: 22,
        borderRadius: '6px',
      }}
    />
  );
}

export default PriorityCell;
