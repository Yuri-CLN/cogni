'use client';

import { Avatar as RadixAvatar, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { forwardRef, type ReactNode } from 'react';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

type RadixAvatarProps = ComponentPropsWithoutRef<typeof RadixAvatar>;

export type AvatarSize =
  | '3xsmall'
  | '2xsmall'
  | 'xsmall'
  | 'small'
  | 'medium'
  | 'large'
  | 'xlarge'
  | 'xxlarge'
  | 'xxxlarge'
  | 'huge'
  | 'massive';
export type AvatarStatus = 'online' | 'offline' | 'away';
export type AvatarCustomColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'destructive'
  | 'info';
export type AvatarRadixColor =
  | 'gray'
  | 'mauve'
  | 'slate'
  | 'sage'
  | 'olive'
  | 'sand'
  | 'tomato'
  | 'red'
  | 'ruby'
  | 'crimson'
  | 'pink'
  | 'plum'
  | 'purple'
  | 'violet'
  | 'iris'
  | 'indigo'
  | 'blue'
  | 'cyan'
  | 'teal'
  | 'jade'
  | 'green'
  | 'grass'
  | 'brown'
  | 'orange'
  | 'sky'
  | 'mint'
  | 'lime'
  | 'yellow'
  | 'amber'
  | 'info'
  | 'gold'
  | 'bronze';
export type AvatarColor = AvatarCustomColor | AvatarRadixColor;
export type AvatarVariant =
  | 'contained'
  | 'outlined'
  | 'text'
  | 'classic'
  | 'soft'
  | 'surface'
  | 'ghost'
  | 'dashed';

interface BaseAvatarProps {
  src?: string;
  alt?: string;
  fallback?: ReactNode;
  size?: AvatarSize;
  status?: AvatarStatus;
  color?: AvatarColor;
  variant?: AvatarVariant;
  className?: string;
  radius?: 'none' | 'small' | 'medium' | 'large' | 'full';
  highContrast?: boolean;
  children?: ReactNode;
}

export type AvatarProps = Omit<
  RadixAvatarProps,
  'size' | 'radius' | 'color' | 'variant' | 'fallback' | 'highContrast'
> &
  BaseAvatarProps;

const sizeMapping = {
  '3xsmall': '1',
  '2xsmall': '1',
  xsmall: '1',
  small: '2',
  medium: '3',
  large: '4',
  xlarge: '5',
  xxlarge: '6',
  xxxlarge: '7',
  huge: '8',
  massive: '9',
} as const;

const radiusMapping = {
  none: 'none',
  small: 'small',
  medium: 'medium',
  large: 'large',
  full: 'full',
} as const;

const variantMapping = {
  classic: 'solid', // Will be styled via CSS with gradient
  contained: 'solid',
  outlined: 'soft', // Will be styled via CSS
  text: 'soft', // Will be styled via CSS
  soft: 'soft',
  ghost: 'soft', // Will be styled via CSS
  surface: 'soft', // Will be styled via CSS
  dashed: 'soft', // Will be styled via CSS
} as const;

function resolveColor(
  color: AvatarColor,
  variant: AvatarVariant,
  accentColor?: string,
): {
  color: RadixAvatarProps['color'];
  highContrast?: boolean;
} {
  // Handle design system colors using colorUtils
  if (
    [
      'default',
      'primary',
      'secondary',
      'success',
      'warning',
      'error',
      'info',
      'destructive',
    ].includes(color as string)
  ) {
    switch (color) {
      case 'primary': {
        const resolvedColor = resolveColorUtil<RadixAvatarProps['color']>(color, accentColor);
        // For primary, use accentColor if it's allowed, otherwise fallback
        const finalColor = isAllowedColor(accentColor || '')
          ? (accentColor as RadixAvatarProps['color'])
          : resolvedColor || 'blue';
        return {
          color: finalColor,
          highContrast: variant === 'classic' ? true : false,
        };
      }
      case 'secondary':
        // Secondary should always be gray with highContrast (almost black)
        return { color: 'gray', highContrast: true };
      case 'default':
        // Default: gray without highContrast (will be styled via CSS)
        return { color: 'gray' };
      case 'success':
      case 'warning':
      case 'error':
      case 'destructive':
      case 'info':
        return {
          color: resolveColorUtil<RadixAvatarProps['color']>(color, accentColor),
        };
      default:
        return { color: 'gray' };
    }
  }
  // Direct Radix colors pass through
  return { color: color as RadixAvatarProps['color'] };
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      src,
      alt,
      fallback,
      size = 'medium',
      status,
      color = 'default',
      variant = 'contained',
      radius = 'full',
      className,
      highContrast,
      children,
      ...props
    },
    ref,
  ) => {
    const mappedSize: NonNullable<RadixAvatarProps['size']> = sizeMapping[size] ?? '3';
    const mappedRadius = radiusMapping[radius] || 'full';
    const mappedVariant =
      variantMapping[variant as NonNullable<BaseAvatarProps['variant']>] || 'solid';
    const theme = useThemeContext();
    const accentColor = theme?.accentColor || 'blue';
    const { color: resolvedColor, highContrast: resolvedContrast } = resolveColor(
      color,
      variant,
      accentColor,
    );
    const fallbackValue = fallback != null ? fallback : !src && children ? children : '';
    const statusClass = status ? `avatar_status--${status}` : undefined;
    return (
      <RadixAvatar
        ref={ref}
        src={src}
        alt={alt}
        fallback={fallbackValue}
        size={mappedSize}
        radius={mappedRadius}
        variant={mappedVariant}
        color={resolvedColor}
        highContrast={typeof highContrast === 'boolean' ? highContrast : resolvedContrast}
        className={clsx(
          'avatar',
          `avatar_size--${size}`,
          `avatar_color--${color}`,
          `avatar_variant--${variant}`,
          className,
          statusClass,
        )}
        {...props}
      />
    );
  },
);
Avatar.displayName = 'Avatar';
