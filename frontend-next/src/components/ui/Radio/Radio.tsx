'use client';

import { Radio } from '@radix-ui/themes';
import clsx from 'clsx';
import { forwardRef } from 'react';
import type { RadixRadioProps } from '@/types/radix-ui';

/**
 * Radio component - wrapper around Radix UI Radio
 * Provides all functionality of the original component while allowing
 * for centralized customization and future extensions.
 */

export type RadioProps = RadixRadioProps;

const UIRadio = forwardRef<HTMLInputElement, RadioProps>(({ className, ...props }, ref) => {
  return <Radio ref={ref} className={clsx('radio', className)} {...props} />;
});

UIRadio.displayName = 'Radio';

export { UIRadio as Radio };
