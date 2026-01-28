'use client';

import { Heading as RadixHeading, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef, ElementType, Ref } from 'react';
import { forwardRef, type ReactNode } from 'react';

import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

export type HeadingSize =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | '3xsmall' // 1
  | '2xsmall' // 2
  | 'xsmall' // 3
  | 'small' // 4
  | 'medium' // 5
  | 'default' // inherit
  | 'large' // 6
  | 'xlarge' // 7
  | '2xlarge' // 8
  | '3xlarge'; // 9;

// Semantic design system colors
export type HeadingSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'destructive'
  | 'info';
// Special text colors (not passed to Radix)
export type HeadingSpecialColor =
  | 'textPrimary'
  | 'textSecondary'
  | 'textTertiary'
  | 'inherit'
  | 'disabled'
  | 'white';
// Combined type: semantic colors + special colors + direct Radix UI colors
export type HeadingColor =
  | HeadingSemanticColor
  | HeadingSpecialColor
  | Exclude<ComponentPropsWithoutRef<typeof RadixHeading>['color'], undefined>;

export interface HeadingProps
  extends Omit<ComponentPropsWithoutRef<typeof RadixHeading>, 'size' | 'color' | 'as'> {
  children?: ReactNode;
  size?: HeadingSize;
  color?: HeadingColor;
  /**
   * Allow non-heading tags for layout (e.g. "div", "span") while keeping heading styles.
   * If a non-heading tag is provided, we render RadixText under the hood.
   */
  as?: ElementType;
  className?: string;
}

const sizeMapping: Record<
  HeadingSize,
  ComponentPropsWithoutRef<typeof RadixHeading>['size'] | undefined
> = {
  h1: '8',
  h2: '7',
  h3: '6',
  h4: '5',
  h5: '4',
  h6: '3',
  '3xsmall': '1',
  '2xsmall': '2',
  xsmall: '3',
  small: '4',
  medium: '5',
  default: undefined, // inherit
  large: '6',
  xlarge: '7',
  '2xlarge': '8',
  '3xlarge': '9',
};

function resolveColor(
  color: HeadingColor,
  accentColor?: string,
): {
  color: ComponentPropsWithoutRef<typeof RadixHeading>['color'] | undefined;
  highContrast?: boolean;
} {
  // Handle special text colors first (not passed to Radix)
  switch (color) {
    case 'textPrimary':
    case 'textSecondary':
    case 'textTertiary':
    case 'inherit':
    case 'disabled':
    case 'white':
      return { color: undefined };
  }

  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return { color: color as ComponentPropsWithoutRef<typeof RadixHeading>['color'] };
  }

  // Handle semantic design system colors
  switch (color) {
    case 'secondary':
      return { color: 'gray', highContrast: true };
    case 'default':
      return { color: 'gray', highContrast: true };
    case 'primary':
    case 'success':
    case 'warning':
    case 'error':
    case 'destructive':
    case 'info':
      return {
        color: resolveColorUtil<ComponentPropsWithoutRef<typeof RadixHeading>['color'] | undefined>(
          color,
          accentColor || undefined,
        ),
      };
    default:
      return { color: undefined };
  }
}

export const Heading = forwardRef<HTMLElement, HeadingProps>(
  ({ children, size = 'h3', color = 'textPrimary', as, className, ...props }, ref) => {
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const { color: resolvedColor, highContrast } = resolveColor(
      color as
        | 'default'
        | 'primary'
        | 'secondary'
        | 'success'
        | 'warning'
        | 'error'
        | 'destructive'
        | 'info'
        | 'gray'
        | 'blue'
        | 'red'
        | 'green'
        | 'teal'
        | 'textPrimary'
        | 'textSecondary'
        | 'textTertiary'
        | 'inherit'
        | 'disabled'
        | 'white',
      accentColor,
    );
    const sizeAsTag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(size) ? size : undefined;

    const asTag = typeof as === 'string' ? as : undefined;
    const isHeadingTag =
      asTag !== undefined ? ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(asTag) : false;

    const computedClassName = clsx(
      'heading',
      `heading_size--${size}`,
      `heading_color--${color}`,
      className,
    );

    // If caller requests a non-heading tag, use RadixText to avoid RadixHeading's strict 'as' typing.
    if (as && !isHeadingTag) {
      const Comp = as as ElementType;
      return (
        <Comp
          ref={ref as unknown as Ref<HTMLElement>}
          className={computedClassName}
          {...(props as Record<string, unknown>)}
        >
          {children}
        </Comp>
      );
    }

    return (
      <RadixHeading
        as={(as || sizeAsTag) as ComponentPropsWithoutRef<typeof RadixHeading>['as']}
        ref={ref as unknown as Ref<HTMLHeadingElement>}
        size={sizeMapping[size]}
        color={resolvedColor}
        highContrast={highContrast}
        className={computedClassName}
        {...props}
      >
        {children}
      </RadixHeading>
    );
  },
);

Heading.displayName = 'Heading';
