'use client';

import clsx from 'clsx';
import { forwardRef } from 'react';
import type { DividerProps } from '@/components/ui';
import { Divider } from '@/components/ui';

/**
 * Separator component - alias for Divider to match Radix UI naming
 * Provides all functionality of Divider for consistency with Radix UI
 */
export type SeparatorProps = DividerProps;

const Separator = forwardRef<HTMLDivElement, SeparatorProps>(({ className, ...props }, ref) => {
  return <Divider ref={ref} className={clsx('separator', className)} {...props} />;
});

Separator.displayName = 'Separator';

export { Separator };
