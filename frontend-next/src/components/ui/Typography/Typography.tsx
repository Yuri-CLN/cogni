'use client';

import { Heading as RadixHeading, Text as RadixText, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import type { CSSProperties } from 'react';
import { forwardRef, type ReactNode } from 'react';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

// MUI-like variants
export type TypographyVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'subtitle1'
  | 'subtitle2'
  | 'body1'
  | 'body2'
  | 'caption'
  | 'overline'
  | 'inherit';

export type TypographyAlign = 'inherit' | 'left' | 'center' | 'right' | 'justify';
export type TypographyWeight = 'light' | 'regular' | 'medium' | 'bold';
// Semantic design system colors
export type TypographySemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'destructive'
  | 'info';
// Special color (not passed to Radix)
export type TypographySpecialColor = 'inherit';
// Combined type: semantic colors + special color + direct Radix UI colors
export type TypographyColor =
  | TypographySemanticColor
  | TypographySpecialColor
  | Exclude<ComponentPropsWithoutRef<typeof RadixText>['color'], undefined>;

export interface TypographyProps {
  children?: ReactNode;
  variant?: TypographyVariant;
  align?: TypographyAlign;
  color?: TypographyColor;
  weight?: TypographyWeight;
  gutterBottom?: boolean;
  noWrap?: boolean;
  paragraph?: boolean;
  as?: React.ElementType;
  className?: string;
  truncate?: boolean;
  style?: CSSProperties;
}

const variantMapping: Record<
  TypographyVariant,
  { as: React.ElementType; isHeading: boolean; size: string }
> = {
  h1: { as: 'h1', isHeading: true, size: '8' },
  h2: { as: 'h2', isHeading: true, size: '7' },
  h3: { as: 'h3', isHeading: true, size: '6' },
  h4: { as: 'h4', isHeading: true, size: '5' },
  h5: { as: 'h5', isHeading: true, size: '4' },
  h6: { as: 'h6', isHeading: true, size: '3' },
  subtitle1: { as: 'h6', isHeading: false, size: '3' },
  subtitle2: { as: 'h6', isHeading: false, size: '2' },
  body1: { as: 'p', isHeading: false, size: '3' },
  body2: { as: 'p', isHeading: false, size: '2' },
  caption: { as: 'span', isHeading: false, size: '1' },
  overline: { as: 'span', isHeading: false, size: '1' },
  inherit: { as: 'span', isHeading: false, size: '2' },
};

const alignMapping: Record<TypographyAlign, ComponentPropsWithoutRef<typeof RadixText>['align']> = {
  inherit: undefined,
  left: 'left',
  center: 'center',
  right: 'right',
  justify: undefined, // Radix does not support justify directly
};

const weightMapping: Record<
  TypographyWeight,
  ComponentPropsWithoutRef<typeof RadixText>['weight']
> = {
  light: 'light',
  regular: 'regular',
  medium: 'medium',
  bold: 'bold',
};

function resolveColor(
  color: TypographyColor,
  accentColor?: string,
): {
  color: ComponentPropsWithoutRef<typeof RadixText>['color'];
  highContrast?: boolean;
} {
  // Handle special color first (not passed to Radix)
  switch (color) {
    case 'inherit':
    case 'default':
      return { color: undefined };
  }

  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return { color: color as ComponentPropsWithoutRef<typeof RadixText>['color'] };
  }

  // Handle semantic design system colors
  switch (color) {
    case 'secondary':
      return { color: 'gray', highContrast: true };
    case 'primary':
    case 'success':
    case 'warning':
    case 'error':
    case 'destructive':
    case 'info':
      return {
        color: resolveColorUtil<ComponentPropsWithoutRef<typeof RadixText>['color'] | undefined>(
          color,
          accentColor || undefined,
        ),
      };
    default:
      return { color: undefined };
  }
}

export const Typography = forwardRef<HTMLElement, TypographyProps>(
  (
    {
      children,
      variant = 'body1',
      align = 'inherit',
      color = 'default',
      weight = 'regular',
      gutterBottom = false,
      noWrap = false,
      paragraph = false,
      as,
      className,
      truncate = false,
      ...props
    },
    ref,
  ) => {
    const mapping = variantMapping[variant] || variantMapping.body1;
    const Component = as || mapping.as;
    const isHeading = mapping.isHeading;
    const size = mapping.size;
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const { color: resolvedColor, highContrast } = resolveColor(color, accentColor);
    const alignValue = alignMapping[align];
    const weightValue = weightMapping[weight];

    const typographyClass = clsx(
      'typography',
      `typography_variant--${variant}`,
      color && `typography_color--${color}`,
      size && `typography_size--${size}`,
      gutterBottom && 'typography_gutterBottom',
      noWrap && 'typography_noWrap',
      paragraph && 'typography_paragraph',
      className,
    );

    if (isHeading) {
      return (
        <RadixHeading
          as={Component as ComponentPropsWithoutRef<typeof RadixHeading>['as']}
          ref={ref as React.Ref<HTMLHeadingElement>}
          size={size as ComponentPropsWithoutRef<typeof RadixHeading>['size']}
          align={alignValue}
          color={resolvedColor}
          highContrast={highContrast}
          weight={weightValue}
          className={typographyClass}
          {...props}
        >
          {children}
        </RadixHeading>
      );
    }
    return (
      <RadixText
        as={Component as ComponentPropsWithoutRef<typeof RadixText>['as']}
        ref={ref as React.Ref<HTMLSpanElement>}
        size={size as ComponentPropsWithoutRef<typeof RadixText>['size']}
        align={alignValue}
        color={resolvedColor}
        highContrast={highContrast}
        weight={weightValue}
        truncate={truncate || noWrap}
        className={typographyClass}
        {...props}
      >
        {children}
      </RadixText>
    );
  },
);

Typography.displayName = 'Typography';
