'use client';

import { RadioGroup as RadixRadioGroup } from '@radix-ui/themes';
import clsx from 'clsx';
import * as React from 'react';
import { forwardRef } from 'react';

/**
 * RadioGroup component - wrapper around Radix UI RadioGroup
 * Provides all functionality of the original component while allowing
 * for centralized customization and future extensions.
 */

const RadioGroupRoot =
  // Radix Themes exports RadioGroup as a namespace (RadioGroup.Root, RadioGroup.Item, ...)
  // but in some versions it can also be a direct component. Support both.
  ((RadixRadioGroup as unknown as { Root?: React.ElementType }).Root ??
    RadixRadioGroup) as React.ElementType;

export type RadioGroupProps = Record<string, unknown> & { className?: string };

const UIRadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(({ className, ...props }, ref) => {
  const safeClassName = typeof className === 'string' ? className : undefined;
  return (
    <RadioGroupRoot
      ref={ref as any}
      className={clsx('radio-group', safeClassName)}
      {...(props as any)}
    />
  );
});

UIRadioGroup.displayName = 'RadioGroup';

export { UIRadioGroup as RadioGroup };
