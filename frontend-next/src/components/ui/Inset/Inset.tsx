'use client';

import { Inset as RadixInset } from '@radix-ui/themes';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef } from 'react';

/**
 * Inset component - wrapper around Radix UI Inset
 * Provides consistent internal padding for content areas
 */
export type InsetProps = ComponentPropsWithoutRef<typeof RadixInset>;

const Inset = forwardRef<HTMLDivElement, InsetProps>((props, ref) => {
  return <RadixInset ref={ref} {...props} />;
});

Inset.displayName = 'Inset';

export { Inset };
