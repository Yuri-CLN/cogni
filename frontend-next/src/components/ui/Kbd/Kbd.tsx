'use client';

import { Kbd as RadixKbd } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import * as React from 'react';

type RadixKbdProps = ComponentPropsWithoutRef<typeof RadixKbd>;

export type KbdSize = 'small' | 'medium' | 'large';
export type KbdColor = 'default' | 'primary' | 'error' | 'warning' | 'info' | 'success';
export type KbdVariant = 'outline' | 'surface' | 'classic' | 'ghost';

export interface KbdProps extends Omit<RadixKbdProps, 'size'> {
  size?: KbdSize;
  color?: KbdColor;
  variant?: KbdVariant;
  hotkey?: string;
}

const sizeMapping: Record<KbdSize, RadixKbdProps['size']> = {
  small: '1',
  medium: '3',
  large: '5',
};

/**
 * Kbd — simple wrapper for Radix Themes Kbd. In the future, this component will be extended and adapted for the project design system.
 */
export const Kbd: React.FC<KbdProps> = ({
  size = 'medium',
  color = 'default',
  variant = 'surface',
  hotkey,
  className,
  ...rest
}) => {
  return (
    <RadixKbd
      size={sizeMapping[size]}
      className={clsx(
        'kbd',
        `kbd_size--${size}`,
        `kbd_color--${color}`,
        `kbd_variant--${variant}`,
        className,
      )}
      {...rest}
    >
      {hotkey || rest.children}
    </RadixKbd>
  );
};
