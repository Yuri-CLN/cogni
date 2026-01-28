'use client';

import * as CheckboxCardsPrimitive from '@radix-ui/themes/components/checkbox-cards';
import { type ComponentProps, type ElementRef, forwardRef } from 'react';

/**
 * CheckboxCards components - wrapper around Radix UI CheckboxCards
 * Provides card-based checkbox groups with custom styling
 */

export type CheckboxCardsRootProps = ComponentProps<typeof CheckboxCardsPrimitive.Root>;
export type CheckboxCardsItemProps = ComponentProps<typeof CheckboxCardsPrimitive.Item>;

const CheckboxCardsRoot = forwardRef<
  ElementRef<typeof CheckboxCardsPrimitive.Root>,
  CheckboxCardsRootProps
>((props, ref) => {
  return <CheckboxCardsPrimitive.Root ref={ref} {...props} />;
});

const CheckboxCardsItem = forwardRef<
  ElementRef<typeof CheckboxCardsPrimitive.Item>,
  CheckboxCardsItemProps
>((props, ref) => {
  return <CheckboxCardsPrimitive.Item ref={ref} {...props} />;
});

CheckboxCardsRoot.displayName = 'CheckboxCardsRoot';
CheckboxCardsItem.displayName = 'CheckboxCardsItem';

export { CheckboxCardsRoot, CheckboxCardsItem };
