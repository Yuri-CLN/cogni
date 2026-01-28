'use client';

import { Skeleton as RadixSkeleton } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef } from 'react';

/**
 * Skeleton component - wrapper around Radix UI Skeleton
 * Provides loading state placeholders for content
 */
export type SkeletonProps = ComponentPropsWithoutRef<typeof RadixSkeleton>;

const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(({ className, ...props }, ref) => {
  return <RadixSkeleton ref={ref} className={clsx('skeleton', className)} {...props} />;
});

Skeleton.displayName = 'Skeleton';

export { Skeleton };
