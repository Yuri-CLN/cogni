'use client';

import { Progress as RadixProgress, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import React, { forwardRef, type ReactNode } from 'react';

import { HelpText } from '@/components/ui';
import { isAllowedColor } from '@/utils/colorUtils';

type RadixProgressProps = ComponentPropsWithoutRef<typeof RadixProgress>;

const sizeMapping = {
  xsmall: '1',
  small: '1',
  medium: '2',
  large: '3',
} as const;

// Semantic design system colors
export type ProgressSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'error'
  | 'success'
  | 'warning'
  | 'info';
// Combined type: semantic colors + direct Radix UI colors
export type ProgressColor = ProgressSemanticColor | Exclude<RadixProgressProps['color'], undefined>;

function resolveColor(color: ProgressColor, accentColor?: string): RadixProgressProps['color'] {
  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return color as RadixProgressProps['color'];
  }

  // Handle semantic design system colors
  switch (color) {
    case 'primary':
      return isAllowedColor(accentColor || '')
        ? (accentColor as RadixProgressProps['color'])
        : 'blue';
    case 'error':
      return 'crimson';
    case 'success':
      return 'jade';
    case 'warning':
      return 'amber';
    case 'info':
      return 'blue';
    case 'secondary':
    case 'default':
    default:
      return 'gray';
  }
}

const variantMapping = {
  surface: 'surface',
  classic: 'classic',
  soft: 'soft',
  ghost: 'ghost',
} as const;

export interface ProgressProps extends Omit<RadixProgressProps, 'size' | 'color' | 'variant'> {
  value: number;
  max?: number;
  size?: 'xsmall' | 'small' | 'medium' | 'large';
  color?: ProgressColor;
  variant?: 'surface' | 'classic' | 'soft' | 'ghost';
  label?: ReactNode;
  helpText?: string;
  error?: boolean;
  className?: string;
  highContrast?: boolean;
}

/**
 * Progress component is a design system adapter for Radix Progress.
 * It supports label, help text, error, size, color, and variant props.
 */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value,
      max = 100,
      size = 'medium',
      color = 'default',
      variant = 'surface',
      label,
      helpText,
      error = false,
      className,
      highContrast = true,
      ...props
    },
    ref,
  ) => {
    const mappedSize = sizeMapping[size] || sizeMapping.medium;
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const mappedColor = error ? 'crimson' : resolveColor(color, accentColor);
    const mappedVariant = variantMapping[variant] || variantMapping.surface;

    return (
      <div className={clsx('progress-wrapper', className)}>
        {label && <div className='progress-label'>{label}</div>}
        <RadixProgress
          value={value}
          max={max}
          highContrast={highContrast}
          size={mappedSize as RadixProgressProps['size']}
          color={mappedColor}
          variant={mappedVariant as RadixProgressProps['variant']}
          ref={ref}
          className={clsx(
            'progress',
            `progress_size--${size}`,
            `progress_color--${color}`,
            `progress_variant--${variant}`,
            { error },
          )}
          data-error={error}
          {...props}
        />
        {helpText && <HelpText error={error}>{helpText}</HelpText>}
      </div>
    );
  },
);

Progress.displayName = 'Progress';

// Export ProgressBar as alias for Progress
export { Progress as ProgressBar };
