'use client';

import { Box as RadixBox } from '@radix-ui/themes';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef } from 'react';

/**
 * Box component - wrapper around Radix UI Box
 * Provides all functionality of the original component while allowing
 * for centralized customization and future extensions.
 */
export type BoxProps = ComponentPropsWithoutRef<typeof RadixBox>;

const Box = forwardRef<HTMLDivElement, BoxProps>((props, ref) => {
  return <RadixBox ref={ref} {...props} />;
});

Box.displayName = 'Box';

export { Box };
