'use client';

import { Checkbox as RadixCheckbox, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import { forwardRef, type ReactNode, useId } from 'react';
import { Flex, Label } from '@/components/ui';
import type { RadixCheckboxProps } from '@/types/radix-ui';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

export type CheckboxSize = 'small' | 'medium' | 'large';
// Semantic design system colors
export type CheckboxSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'destructive';
// Combined type: semantic colors + direct Radix UI colors
export type CheckboxColor = CheckboxSemanticColor | Exclude<RadixCheckboxProps['color'], undefined>;
export type CheckboxVariant = 'classic' | 'surface' | 'soft';

interface BaseCheckboxProps {
  size?: CheckboxSize;
  color?: CheckboxColor;
  variant?: CheckboxVariant;
  className?: string;
  label?: ReactNode;
  highContrast?: boolean;
  id?: string;
}

export type CheckboxProps = Omit<RadixCheckboxProps, 'size' | 'color' | 'variant'> &
  BaseCheckboxProps;

const sizeMapping = {
  small: '1',
  medium: '2',
  large: '3',
} as const;

const variantMapping = {
  classic: 'classic',
  surface: 'surface',
  soft: 'soft',
} as const;

function resolveColor(
  color: CheckboxColor,
  accentColor?: string,
): {
  color: RadixCheckboxProps['color'];
  highContrast?: boolean;
} {
  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return { color: color as RadixCheckboxProps['color'] };
  }

  // Handle semantic design system colors
  switch (color) {
    case 'primary':
      return {
        color: isAllowedColor(accentColor || '')
          ? (accentColor as RadixCheckboxProps['color'])
          : 'blue',
        highContrast: true,
      };
    case 'secondary':
      return { color: 'gray', highContrast: true };
    case 'default':
      return { color: 'gray' };
    case 'success':
    case 'warning':
    case 'info':
    case 'error':
    case 'destructive':
      return {
        color: resolveColorUtil<RadixCheckboxProps['color']>(color, accentColor),
        highContrast: undefined,
      };
    default:
      return { color: 'gray' };
  }
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      variant = 'classic',
      color = 'primary',
      size = 'medium',
      className,
      label,
      highContrast = true,
      id,
      ...props
    },
    ref,
  ) => {
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const { color: resolvedColor, highContrast: resolvedContrast } = resolveColor(
      color,
      accentColor,
    );
    const mappedSize = sizeMapping[size];
    const mappedVariant = variantMapping[variant];
    const generatedId = useId();
    const checkboxId = id || generatedId;
    if (label) {
      return (
        <Flex display='flex' direction='row' align='center' gap='2' asChild>
          <Label htmlFor={checkboxId}>
            <RadixCheckbox
              ref={ref}
              id={checkboxId}
              color={resolvedColor}
              variant={mappedVariant}
              size={mappedSize}
              highContrast={typeof highContrast === 'boolean' ? highContrast : resolvedContrast}
              className={clsx(
                'checkbox',
                `checkbox_size--${size}`,
                `checkbox_color--${color}`,
                `checkbox_variant--${variant}`,
                className,
              )}
              {...props}
            />
            {label}
          </Label>
        </Flex>
      );
    }
    return (
      <Flex align='center' gap='2' asChild>
        <RadixCheckbox
          ref={ref}
          id={checkboxId}
          color={resolvedColor}
          variant={mappedVariant}
          size={mappedSize}
          highContrast={typeof highContrast === 'boolean' ? highContrast : resolvedContrast}
          className={clsx(
            'checkbox',
            `checkbox_size--${size}`,
            `checkbox_color--${color}`,
            `checkbox_variant--${variant}`,
            className,
          )}
          {...props}
        />
      </Flex>
    );
  },
);
Checkbox.displayName = 'Checkbox';
