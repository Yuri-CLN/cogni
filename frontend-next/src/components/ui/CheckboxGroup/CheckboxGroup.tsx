'use client';

import * as CheckboxGroupPrimitive from '@radix-ui/themes/components/checkbox-group';
import { type ComponentProps, type ElementRef, forwardRef } from 'react';

/**
 * CheckboxGroup components - wrapper around Radix UI CheckboxGroup
 * Provides controlled checkbox groups with validation
 */

export type CheckboxGroupRootProps = ComponentProps<typeof CheckboxGroupPrimitive.Root>;
export type CheckboxGroupItemProps = ComponentProps<typeof CheckboxGroupPrimitive.Item>;

const CheckboxGroupRoot = forwardRef<
  ElementRef<typeof CheckboxGroupPrimitive.Root>,
  CheckboxGroupRootProps
>((props, ref) => {
  return <CheckboxGroupPrimitive.Root ref={ref} {...props} />;
});

const CheckboxGroupItem = forwardRef<
  ElementRef<typeof CheckboxGroupPrimitive.Item>,
  CheckboxGroupItemProps
>((props, ref) => {
  return <CheckboxGroupPrimitive.Item ref={ref} {...props} />;
});

CheckboxGroupRoot.displayName = 'CheckboxGroupRoot';
CheckboxGroupItem.displayName = 'CheckboxGroupItem';

export { CheckboxGroupRoot, CheckboxGroupItem };
