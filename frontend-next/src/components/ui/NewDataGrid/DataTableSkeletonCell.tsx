'use client';

import React from 'react';
import type { DataTableColumnMeta } from './types';
import { DataCellSkeletons, DefaultDataCellSkeleton } from '@/components/ui/DataCell/DataCell';

interface DataTableSkeletonCellProps {
  columnId: string;
  meta?: DataTableColumnMeta;
}

/**
 * Generates appropriate skeleton cell based on cell variant type
 * Uses skeleton from the cell component if available, otherwise uses default
 */
export function DataTableSkeletonCell({ columnId, meta }: DataTableSkeletonCellProps) {
  void columnId;
  const cellMeta = meta?.cell;
  const variant = cellMeta?.variant;

  // Check if custom skeleton is provided (has priority over default)
  if (cellMeta?.skeleton) {
    // If it's a React component (function/class)
    if (typeof cellMeta.skeleton === 'function' || React.isValidElement(cellMeta.skeleton)) {
      // If it's a component type, instantiate it
      if (typeof cellMeta.skeleton === 'function') {
        const SkeletonComponent = cellMeta.skeleton;
        // Pass skeleton props if provided
        const skeletonProps = cellMeta.skeletonProps || {};
        return <SkeletonComponent {...skeletonProps} />;
      }
      // If it's already a React element, return as-is
      return <>{cellMeta.skeleton}</>;
    }
  }

  // Get skeleton component from DataCellSkeletons map
  if (variant) {
    const SkeletonComponent = DataCellSkeletons[variant];
    if (SkeletonComponent) {
      return <SkeletonComponent />;
    }
  }

  // Fallback to default skeleton
  return <DefaultDataCellSkeleton />;
}
