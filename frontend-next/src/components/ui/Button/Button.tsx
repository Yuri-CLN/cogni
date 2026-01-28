'use client';

import {
  Button as RadixButton,
  type ButtonProps as RadixButtonProps,
  IconButton as RadixIconButton,
  type IconButtonProps as RadixIconButtonProps,
  Link as RadixLink,
  type LinkProps as RadixLinkProps,
  Slot,
} from '@radix-ui/themes';
import clsx from 'clsx';
import Link from 'next/link';
import { type ComponentProps, forwardRef, type ReactNode, type Ref } from 'react';
import { Text } from '@/components/ui';
import { useAccentColor } from '@/hooks';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

export type ButtonVariant =
  | 'contained'
  | 'outlined'
  | 'text'
  | 'link'
  | 'classic'
  | 'soft'
  | 'surface'
  | 'ghost'
  // Alias used in some call sites (equivalent to contained)
  | 'filled'
  // Alias for Radix variant name used in some call sites
  | 'solid';
// Semantic design system colors
export type ButtonSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'light'
  | 'destructive'
  | 'info';

// Combined type: semantic colors + direct Radix UI colors
export type ButtonColor = ButtonSemanticColor | Exclude<RadixButtonProps['color'], undefined>;
export type ButtonSize = 'small' | 'medium' | 'large' | 'xsmall';

interface BaseButtonProps {
  asChild?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  isIconOnly?: boolean;
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  justify?: boolean;
  href?: string;
  asLink?: 'next' | 'anchor';
  target?: string;
  rel?: string;
  ghost?: boolean;
  highContrast?: boolean;
  type?: string;
  labelProp?: React.ComponentProps<typeof Text>; // For Text component props like truncate, className, etc.
}

export type ButtonProps = Omit<
  RadixButtonProps & RadixIconButtonProps,
  'color' | 'size' | 'variant'
> &
  BaseButtonProps &
  Omit<ComponentProps<'button'>, 'ref'> &
  ComponentProps<typeof Slot>;

const sizeMapping = {
  xsmall: '1',
  small: '2',
  medium: '3',
  large: '4',
} as const;

const variantMapping = {
  classic: 'classic',
  contained: 'solid',
  filled: 'solid',
  solid: 'solid',
  outlined: 'outline',
  text: 'outline',
  soft: 'soft',
  ghost: 'ghost',
  surface: 'surface',
} as const;

function resolveColor(
  color: ButtonColor,
  variant: ButtonVariant,
  accentColor: string,
): { color: RadixButtonProps['color']; highContrast?: boolean } {
  // highContrast default false
  let highContrast = false;
  let radixColor: RadixButtonProps['color'];

  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return { color: color as RadixButtonProps['color'] };
  }

  // Handle semantic design system colors
  switch (color) {
    case 'light':
      radixColor = 'sky';
      break;
    case 'primary': {
      // Primary always equals accent color - use accentColor directly
      radixColor = (accentColor as RadixButtonProps['color']) || 'blue';
      highContrast = true;
      break;
    }
    case 'secondary':
      // Secondary should always be gray with highContrast (almost black)
      radixColor = 'gray';
      highContrast = true;
      break;
    case 'default':
      // Default: gray without highContrast (will be styled via CSS)
      radixColor = 'gray';
      break;
    case 'info':
    case 'success':
    case 'warning':
    case 'error':
    case 'destructive':
      // Use colorUtils for design system colors
      radixColor = resolveColorUtil<RadixButtonProps['color']>(color, accentColor);
      break;
    default:
      radixColor = 'gray';
      break;
  }

  // highContrast for some colors/variants (component-specific logic)
  if (color === 'primary' && variant === 'classic') highContrast = true;
  if (color === 'error' && variant === 'contained') highContrast = true;
  if (color === 'destructive' && variant === 'contained') highContrast = true;

  return { color: radixColor, highContrast };
}

const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  (
    {
      variant = 'soft',
      color = 'secondary',
      size = 'medium',
      asChild = false,
      isIconOnly = false,
      className,
      startIcon,
      endIcon,
      children,
      type = 'button',
      highContrast,
      justify = false,
      fullWidth = false,
      href,
      asLink,
      target,
      rel,
      labelProp,
      ...props
    },
    ref,
  ) => {
    // Use RadixLink for link variant, otherwise use Button/IconButton
    const Comp = variant === 'link' ? RadixLink : isIconOnly ? RadixIconButton : RadixButton;

    const renderContent = () => {
      if (isIconOnly) {
        return startIcon || endIcon || children;
      }

      const content = [];

      if (startIcon) {
        content.push(
          <span key='start-icon' className='button__icon button__icon--start'>
            {startIcon}
          </span>,
        );
      }

      if (children) {
        content.push(
          <Text key='label' size='inherit' className='button__label' as='span' {...labelProp}>
            {children}
          </Text>,
        );
      }

      if (endIcon) {
        content.push(
          <span key='end-icon' className='button__icon button__icon--end'>
            {endIcon}
          </span>,
        );
      }

      return content;
    };

    const accentColor = useAccentColor();
    const radixSize = sizeMapping[size as NonNullable<BaseButtonProps['size']>];
    const radixVariant = variant === 'link' ? undefined : variantMapping[variant];
    const { color: resolvedColor, highContrast: resolvedContrast } = resolveColor(
      color,
      variant,
      accentColor,
    );

    const computedClassName = clsx(
      'button',
      `button_size--${size}`,
      `button_color--${color}`,
      `button_variant--${variant}`,
      className,
      {
        'button--full-width': fullWidth,
        'button--justify': justify,
      },
    );

    // For link variant, use RadixLink component
    if (variant === 'link') {
      const linkProps: Partial<RadixLinkProps> & {
        href?: string;
        target?: string;
        rel?: string;
        className?: string;
      } = {
        className: computedClassName,
        color: resolvedColor,
        size: radixSize,
        highContrast: typeof highContrast === 'boolean' ? highContrast : resolvedContrast,
      };

      if (href) {
        linkProps.href = href;
        linkProps.target = target;
        linkProps.rel = target === '_blank' ? 'noopener noreferrer' : rel;
      }

      // Filter out button-specific props that Link doesn't accept
      const { type: _, asChild: __, ...linkAcceptedProps } = props as Record<string, unknown>;

      return (
        <RadixLink
          ref={ref as Ref<HTMLAnchorElement>}
          {...linkProps}
          {...linkAcceptedProps}
          key={color === 'primary' ? `primary-link-${accentColor}` : undefined}
        >
          {renderContent()}
        </RadixLink>
      );
    }

    const commonProps = {
      // This component can render as a <button>, <a> (via asChild), or RadixLink.
      // Keep ref permissive to avoid incorrect element-type coupling in TypeScript.
      ref: ref as Ref<any>,
      className: computedClassName,
      color: resolvedColor,
      size: radixSize,
      variant: radixVariant as NonNullable<typeof radixVariant>,
      highContrast: typeof highContrast === 'boolean' ? highContrast : resolvedContrast,
      asChild,
      ...props,
    };

    if (href) {
      const linkProps = {
        href,
        target,
        rel: target === '_blank' ? 'noopener noreferrer' : rel,
      };

      const anchorCommonProps = commonProps;

      if (asLink === 'next') {
        return (
          <Comp {...anchorCommonProps} asChild>
            <Link {...linkProps}>{renderContent()}</Link>
          </Comp>
        );
      }

      return (
        <Comp {...anchorCommonProps} asChild>
          <a {...linkProps}>{renderContent()}</a>
        </Comp>
      );
    }

    if (asChild) {
      return <Comp {...commonProps}>{children}</Comp>;
    }

    return (
      <Comp
        {...commonProps}
        type={type}
        key={color === 'primary' ? `primary-${accentColor}` : undefined}
      >
        {renderContent()}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { Button };
