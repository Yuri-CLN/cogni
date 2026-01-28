'use client';

import { Grid as RadixGrid } from '@radix-ui/themes';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef } from 'react';

/**
 * Grid component - wrapper around Radix UI Grid
 * Provides all functionality of the original component while allowing
 * for centralized customization and future extensions.
 */
export type GridProps = ComponentPropsWithoutRef<typeof RadixGrid>;

const Grid = forwardRef<HTMLDivElement, GridProps>((props, ref) => {
  return <RadixGrid ref={ref} {...props} />;
});

Grid.displayName = 'Grid';

export { Grid };
