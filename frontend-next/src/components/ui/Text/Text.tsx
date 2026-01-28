'use client';

import type { TextProps as RadixTextProps } from '@radix-ui/themes';
import { Text as RadixText, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import React, { forwardRef, type ReactNode } from 'react';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

/**
 * Props that are used across higher-level UI components (e.g. DataCell variants),
 * but must never be forwarded to a real DOM element to avoid React warnings like:
 * "React does not recognize the `showEmail` prop on a DOM element".
 *
 * Keep this list minimal and focused on known non-DOM, internal-only props.
 */
const NON_DOM_PROPS = new Set<string>([
  // DataCell / table meta props that can leak via prop spreading
  'showEmail',
  'disableHoverCard',
  'avatarOnly',
  'viewMode',
  'user',
  'showAvatar',
  'showIcon',
  'showTooltip',
  'showGroup',
  'showTime',
  'relative',
  'serverTimezone',
  'maxVisible',
  'chipSize',
  'chipColor',
  'chipVariant',
  'badgeSize',
  'actionMap',
  'messageType',
  'messageMaxWidth',
  'noWrapper',
  'showOnHover',
  'underlinedLink',
  'asLink',
  'emptyText',
  'isHuge',
  'assignment',
]);

function omitNonDomProps<T extends Record<string, unknown>>(props: T): Omit<T, never> {
  const result: Record<string, unknown> = {};
  for (const key in props) {
    if (!Object.prototype.hasOwnProperty.call(props, key)) continue;
    if (NON_DOM_PROPS.has(key)) continue;
    result[key] = props[key];
  }
  return result as Omit<T, never>;
}

export type TextSize =
  | '3xsmall'
  | '2xsmall'
  | 'xsmall'
  | 'small'
  | 'medium'
  | 'default'
  | 'large'
  | 'xlarge'
  | '2xlarge'
  | '3xlarge'
  | 'lead'
  | 'tagline'
  | 'subtitle'
  | 'caption'
  | 'label'
  | 'inherit';

// Semantic design system colors
export type TextSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'destructive'
  | 'info';
// Special text colors (not passed to Radix)
export type TextSpecialColor =
  | 'textPrimary'
  | 'textSecondary'
  | 'textTertiary'
  | 'inherit'
  | 'disabled'
  | 'white';
// Combined type: semantic colors + special colors + direct Radix UI colors
export type TextColor =
  | TextSemanticColor
  | TextSpecialColor
  | Exclude<RadixTextProps['color'], undefined>;

// Create polymorphic type for TextProps
type PolymorphicTextProps<C extends React.ElementType = 'p'> = {
  as?: C;
  children?: ReactNode;
  size?: TextSize;
  color?: TextColor;
  className?: string;
} & Omit<
  React.ComponentPropsWithoutRef<C>,
  keyof {
    as?: C;
    children?: ReactNode;
    size?: TextSize;
    color?: TextColor;
    className?: string;
  }
> &
  Omit<RadixTextProps, 'size' | 'color' | 'as' | 'children' | 'className'>;

export type TextProps<C extends React.ElementType = 'p'> = PolymorphicTextProps<C>;

function resolveColor(
  color: TextColor,
  accentColor?: string,
): {
  color: RadixTextProps['color'] | undefined;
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
    case 'default':
      return { color: undefined };
  }

  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return { color: color as RadixTextProps['color'] };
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
        color: resolveColorUtil<RadixTextProps['color'] | undefined>(
          color,
          accentColor || undefined,
        ),
      };
    default:
      return { color: undefined };
  }
}

export const Text = forwardRef<HTMLElement, TextProps<React.ElementType>>(
  ({ children, size = 'default', color = 'inherit', className, as = 'p', ...restProps }, ref) => {
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const { color: resolvedColor, highContrast } = resolveColor(color, accentColor);
    const forwardedProps = omitNonDomProps(restProps as Record<string, unknown>);

    return (
      <RadixText
        as={as}
        ref={ref}
        color={resolvedColor}
        highContrast={highContrast}
        className={clsx('text', `text_color--${color}`, `text_size--${size}`, className)}
        {...forwardedProps}
      >
        {children}
      </RadixText>
    );
  },
);
Text.displayName = 'Text';
