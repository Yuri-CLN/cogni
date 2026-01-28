'use client';

import { Link as RadixLink } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef } from 'react';
import type { TextSize } from '../Text/Text';

/**
 * Link component - wrapper around Radix UI Link
 * Provides all functionality of the original component while allowing
 * for centralized customization and future extensions.
 * Supports TextSize for consistent sizing with Text component.
 */
export type LinkSize = TextSize;

// Map TextSize to Radix Link numeric sizes (1-9)
const sizeMapping: Record<TextSize, '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'> = {
  '3xsmall': '1',
  '2xsmall': '1',
  xsmall: '1',
  small: '2',
  medium: '2',
  default: '2',
  large: '3',
  xlarge: '3',
  '2xlarge': '4',
  '3xlarge': '4',
  lead: '3',
  tagline: '4',
  subtitle: '3',
  caption: '1',
  label: '2',
  inherit: '2',
};

export type LinkProps = Omit<ComponentPropsWithoutRef<typeof RadixLink>, 'size'> & {
  size?: LinkSize;
};

const Link = forwardRef<HTMLAnchorElement, LinkProps>(({ className, size, ...props }, ref) => {
  const radixSize = size ? sizeMapping[size] : undefined;

  return (
    <RadixLink
      ref={ref}
      size={radixSize}
      className={clsx('link', size && `link_size--${size}`, className)}
      {...props}
    />
  );
});

Link.displayName = 'Link';

export { Link };
