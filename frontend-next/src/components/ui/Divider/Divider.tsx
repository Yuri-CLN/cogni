'use client';

import { Separator as RadixSeparator, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import { forwardRef } from 'react';

import { Flex } from '@/components/ui/Flex';
import type { RadixSeparatorProps } from '@/types/radix-ui';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

export type DividerOrientation = 'horizontal' | 'vertical';
// Semantic design system colors
export type DividerSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'destructive';
// Combined type: semantic colors + direct Radix UI colors
export type DividerColor = DividerSemanticColor | Exclude<RadixSeparatorProps['color'], undefined>;
export type DividerSize = 'small' | 'medium' | 'large' | 'full';

export interface DividerProps extends Omit<RadixSeparatorProps, 'color' | 'size' | 'orientation'> {
  orientation?: DividerOrientation;
  color?: DividerColor;
  size?: DividerSize;
  className?: string;
  children?: React.ReactNode;
}

function resolveColor(color: DividerColor, accentColor?: string): RadixSeparatorProps['color'] {
  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return color as RadixSeparatorProps['color'];
  }

  // Handle semantic design system colors
  switch (color) {
    case 'secondary':
    case 'default':
      return 'gray';
    case 'primary':
    case 'success':
    case 'warning':
    case 'error':
    case 'destructive':
      return resolveColorUtil<RadixSeparatorProps['color']>(color, accentColor);
    default:
      return 'gray';
  }
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  (
    { orientation = 'horizontal', color = 'default', size = 'full', className, children, ...props },
    ref,
  ) => {
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const mappedColor = resolveColor(color, accentColor);
    const sizeMapping = {
      small: '1',
      medium: '2',
      large: '3',
      full: '4',
    } as const;

    // If children are provided, wrap them in Flex with two Dividers
    if (children) {
      const flexDirection = orientation === 'horizontal' ? 'row' : 'column';

      // Create divider props for both dividers
      const dividerProps = {
        orientation,
        color,
        size,
        className: clsx(
          'divider',
          `divider_size--${size}`,
          orientation === 'horizontal' ? 'w-full' : 'h-full',
        ),
      };

      return (
        <Flex
          align='center'
          gap='2'
          ref={ref}
          direction={flexDirection}
          className={className}
          {...props}
        >
          <RadixSeparator
            orientation={orientation}
            color={mappedColor}
            size={sizeMapping[size]}
            className={dividerProps.className}
          />
          {children}
          <RadixSeparator
            orientation={orientation}
            color={mappedColor}
            size={sizeMapping[size]}
            className={dividerProps.className}
          />
        </Flex>
      );
    }

    // Default behavior: render single Divider
    return (
      <RadixSeparator
        ref={ref}
        orientation={orientation}
        color={mappedColor}
        size={sizeMapping[size]}
        className={clsx(
          'divider',
          `divider_size--${size}`,
          orientation === 'horizontal' ? 'w-full' : 'h-full',
          className,
        )}
        {...props}
      />
    );
  },
);
Divider.displayName = 'Divider';
