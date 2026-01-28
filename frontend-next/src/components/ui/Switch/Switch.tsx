'use client';

import { Switch as RadixSwitch, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { forwardRef, useId } from 'react';

import { HelpText, Label } from '@/components/ui';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

type RadixSwitchProps = ComponentPropsWithoutRef<typeof RadixSwitch>;

const sizeMapping = {
  small: '1',
  medium: '2',
  large: '3',
} as const;

// Semantic design system colors
export type SwitchSemanticColor = 'default' | 'primary' | 'error' | 'success' | 'warning' | 'info';
// Combined type: semantic colors + direct Radix UI colors
export type SwitchColor = SwitchSemanticColor | Exclude<RadixSwitchProps['color'], undefined>;

function resolveColor(
  color: SwitchColor,
  accentColor?: string,
): {
  color: RadixSwitchProps['color'];
  highContrast?: boolean;
} {
  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return { color: color as RadixSwitchProps['color'] };
  }

  // Handle semantic design system colors
  return {
    color: resolveColorUtil<RadixSwitchProps['color']>(color, accentColor || undefined),
  };
}

const variantMapping = {
  classic: 'classic',
  surface: 'surface',
  soft: 'soft',
  ghost: 'ghost',
} as const;

export interface SwitchProps extends Omit<RadixSwitchProps, 'size' | 'color' | 'variant'> {
  label?: ReactNode;
  size?: 'small' | 'medium' | 'large';
  color?: SwitchColor;
  variant?: 'classic' | 'surface' | 'soft' | 'ghost';
  error?: boolean;
  helpText?: string;
  errorMessage?: string;
  className?: string;
}

/**
 * Switch component is a design system adapter for Radix Switch.
 * It supports label, help text, error, size, color, and variant props.
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      label,
      highContrast = true,
      size = 'medium',
      color = 'primary',
      variant = 'surface',
      error = false,
      helpText,
      errorMessage,
      className,
      ...props
    },
    ref,
  ) => {
    const inputId = useId();
    const mappedSize = sizeMapping[size] || sizeMapping.medium;
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const { color: mappedColor, highContrast: mappedHighContrast } = error
      ? { color: 'crimson' as RadixSwitchProps['color'], highContrast: undefined }
      : resolveColor(color, accentColor);
    const mappedVariant = variantMapping[variant] || variantMapping.surface;

    return (
      <div className={clsx('switch-wrapper', className)}>
        {label && (
          <Label htmlFor={inputId} className={clsx({ error })}>
            {label}
          </Label>
        )}
        <RadixSwitch
          id={inputId}
          size={mappedSize as RadixSwitchProps['size']}
          color={mappedColor}
          variant={mappedVariant as RadixSwitchProps['variant']}
          highContrast={highContrast || mappedHighContrast}
          ref={ref}
          className={clsx(
            'switch',
            `switch_size--${size}`,
            `switch_color--${color}`,
            `switch_variant--${variant}`,
            { error },
          )}
          data-error={error}
          {...props}
        />
        {(errorMessage || helpText) && (
          <HelpText error={error}>{error ? errorMessage : helpText}</HelpText>
        )}
      </div>
    );
  },
);

Switch.displayName = 'Switch';
