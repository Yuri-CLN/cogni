'use client';

import { Badge as RadixBadge, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef, type ReactNode } from 'react';

import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

type RadixBadgeProps = ComponentPropsWithoutRef<typeof RadixBadge>;

export type BadgeVariant =
  | 'contained'
  | 'soft'
  | 'surface'
  | 'outlined'
  | 'dashed'
  | 'ghost'
  // Alias for Radix variant name used in some call sites
  | 'solid';
// Semantic design system colors
export type BadgeSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'feature'
  | 'destructive';
// Combined type: semantic colors + direct Radix UI colors
export type BadgeColor = BadgeSemanticColor | Exclude<RadixBadgeProps['color'], undefined>;
export type BadgeSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';

interface BaseBadgeProps {
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  color?: BadgeColor;
  variant?: BadgeVariant;
  size?: BadgeSize;
  /**
   * Optional gap between icon/label slots.
   * Used in a few call sites; forwarded to CSS `gap` on the root element.
   */
  gap?: string | number;
  children?: ReactNode;
  className?: string;
  radius?: 'none' | 'xsmall' | 'small' | 'medium' | 'large' | 'full';
  pill?: boolean;
}

export type BadgeProps = Omit<
  ComponentPropsWithoutRef<typeof RadixBadge>,
  'color' | 'size' | 'variant' | 'radius'
> &
  BaseBadgeProps;

const sizeMapping = {
  xsmall: '1',
  small: '1',
  medium: '2',
  large: '3',
  xlarge: '3',
} as const;

const variantMapping = {
  contained: 'solid',
  solid: 'solid',
  soft: 'soft',
  surface: 'surface',
  outlined: 'outline',
  dashed: 'outline',
  ghost: 'soft',
} as const;

const radiusMapping = {
  none: 'none',
  xsmall: 'small',
  small: 'small',
  medium: 'medium',
  large: 'large',
  full: 'full',
} as const;

function resolveColor(
  color: BadgeColor,
  accentColor?: string,
): {
  color: RadixBadgeProps['color'];
  highContrast?: boolean;
} {
  // Check if color is a direct Radix UI color
  if (isAllowedColor(color)) {
    return { color: color as RadixBadgeProps['color'] };
  }

  // Handle design system colors
  switch (color) {
    case 'primary':
      return {
        color: resolveColorUtil<RadixBadgeProps['color']>(color, accentColor || undefined),
      };
    case 'secondary':
      // Secondary should always be gray with highContrast (almost black)
      return { color: 'gray', highContrast: true };
    default:
      // Use colorUtils for all other colors
      return { color: resolveColorUtil<RadixBadgeProps['color']>(color, accentColor || undefined) };
  }
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      variant = 'surface',
      color = 'default',
      size = 'medium',
      radius = 'medium',
      pill = false,
      className,
      startIcon,
      endIcon,
      gap,
      children,
      ...props
    },
    ref,
  ) => {
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const { color: resolvedColor, highContrast = false } = resolveColor(color, accentColor);
    const mappedSize = sizeMapping[size];
    const mappedVariant = variantMapping[variant];
    const mappedRadius = pill ? 'full' : radiusMapping[radius];

    const renderContent = () => (
      <>
        {startIcon && <span className='badge__icon badge__icon--start'>{startIcon}</span>}
        <span className='badge__label'>{children}</span>
        {endIcon && <span className='badge__icon badge__icon--end'>{endIcon}</span>}
      </>
    );

    const computedStyle =
      gap === undefined
        ? props.style
        : {
            ...props.style,
            gap: typeof gap === 'number' ? `${gap}px` : gap,
          };

    return (
      <RadixBadge
        ref={ref}
        color={resolvedColor}
        variant={mappedVariant}
        radius={mappedRadius}
        size={mappedSize}
        highContrast={highContrast}
        style={computedStyle}
        className={clsx(
          'badge',
          `badge_size--${size}`,
          `badge_color--${color}`,
          `badge_variant--${variant}`,
          className,
        )}
        {...props}
      >
        {renderContent()}
      </RadixBadge>
    );
  },
);

Badge.displayName = 'Badge';

export { Badge };
