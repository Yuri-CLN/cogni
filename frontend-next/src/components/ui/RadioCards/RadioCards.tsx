'use client';

import * as RadioCardsPrimitive from '@radix-ui/themes/components/radio-cards';
import { type ComponentProps, type ElementRef, forwardRef } from 'react';

/**
 * RadioCards components - wrapper around Radix UI RadioCards
 * Provides card-based radio groups with custom styling
 */

export type RadioCardsRootProps = ComponentProps<typeof RadioCardsPrimitive.Root>;
export type RadioCardsItemProps = ComponentProps<typeof RadioCardsPrimitive.Item>;

const RadioCardsRoot = forwardRef<ElementRef<typeof RadioCardsPrimitive.Root>, RadioCardsRootProps>(
  (props, ref) => {
    return <RadioCardsPrimitive.Root ref={ref} {...props} />;
  },
);

const RadioCardsItem = forwardRef<ElementRef<typeof RadioCardsPrimitive.Item>, RadioCardsItemProps>(
  (props, ref) => {
    return <RadioCardsPrimitive.Item ref={ref} {...props} />;
  },
);

RadioCardsRoot.displayName = 'RadioCardsRoot';
RadioCardsItem.displayName = 'RadioCardsItem';

export { RadioCardsRoot, RadioCardsItem };
