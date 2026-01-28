'use client';

import { Card as RadixCard, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import React, { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Flex, type FlexProps, Text, type TextProps } from '@/components/ui';
import { isAllowedColor, resolveColor as resolveColorUtil } from '@/utils/colorUtils';

type RadixCardProps = ComponentPropsWithoutRef<typeof RadixCard>;

export type CardSize = 'xsmall' | 'small' | 'medium' | 'large';
export type CardVariant =
  | 'surface'
  | 'classic'
  | 'ghost'
  | 'soft'
  | 'dashed'
  | 'outlined'
  | 'contained';
export type CardDividerSide = 'top' | 'right' | 'bottom' | 'left';
export type CardDivider = CardDividerSide | CardDividerSide[];
// Semantic design system colors
export type CardSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'destructive';
// Combined type: semantic colors + direct Radix UI colors (as string since Card doesn't use Radix color prop)
export type CardColor = CardSemanticColor | (string & {});

interface BaseCardProps extends Omit<FlexProps, 'size' | 'variant' | 'color'> {
  size?: CardSize | 'none';
  variant?: CardVariant;
  color?: CardColor;
  asChild?: boolean;
  className?: string;
  children?: ReactNode;
  /**
   * Disables padding for the card. Adds the class 'card_noPadding'.
   */
  disablePadding?: boolean;
  /**
   * Sets the background color of the card via CSS variable --card-background-color.
   * Can be any valid CSS color value (hex, rgb, rgba, color name, CSS variable, etc.).
   * The color is applied through Radix UI's pseudo-element mechanism, ensuring proper styling.
   */
  background?: string;
  /**
   * Makes the card appear as a panel by removing border-radius, box-shadow, and border.
   * Adds the class 'card_isPanel'.
   */
  isPanel?: boolean;
  /**
   * Disables negative margins for child elements (CardHeader, CardContent, CardFooter).
   * Automatically set to true when disablePadding is true.
   */
  disableNegativeMargins?: boolean;
  /**
   * Adds dividers to the card. Can be a single side or an array of sides.
   * Adds classes like 'card_divider--top', 'card_divider--bottom', etc.
   */
  divider?: CardDivider;
}

export type CardProps = Omit<RadixCardProps, 'size' | 'variant' | 'color'> &
  BaseCardProps &
  HTMLAttributes<HTMLDivElement>;

const sizeMapping = {
  xsmall: '1',
  small: '2',
  medium: '3',
  large: '4',
  none: '1',
} as const;

const variantMapping = {
  surface: 'surface',
  classic: 'classic',
  ghost: 'ghost',
  soft: 'soft',
  dashed: 'surface', // Use surface as base, style via CSS
  outlined: 'soft', // Use classic as base, style via CSS
  contained: 'surface', // Use surface as base, style via CSS
} as const;

/**
 * Resolve design system color to Radix UI color for CSS class generation
 * Note: Radix Card doesn't support color prop directly, so colors are applied via CSS classes
 */
function resolveColor(
  color: CardColor,
  _variant: CardVariant,
  accentColor?: string,
): {
  radixColor: string;
  cssColor: CardColor;
} {
  // Handle custom design system colors using colorUtils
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
    ].includes(color)
  ) {
    switch (color) {
      case 'primary': {
        // Use colorUtils for primary, but allow accentColor override
        const resolvedColor = resolveColorUtil<string>(color, accentColor);
        const finalColor = isAllowedColor(accentColor || '')
          ? accentColor || 'blue'
          : resolvedColor || 'blue';
        return {
          radixColor: finalColor,
          cssColor: 'primary',
        };
      }
      case 'secondary':
        return { radixColor: 'gray', cssColor: 'secondary' };
      case 'default':
        return { radixColor: 'gray', cssColor: 'default' };
      case 'success':
      case 'warning':
      case 'error':
      case 'destructive':
        return {
          radixColor: resolveColorUtil<string>(color, accentColor),
          cssColor: color,
        };
      case 'info':
        // Info maps to cyan in Card (not blue like in colorUtils)
        return { radixColor: 'cyan', cssColor: 'info' };
      default:
        return { radixColor: 'gray', cssColor: 'default' };
    }
  }

  // Direct Radix colors pass through
  return {
    radixColor: color,
    cssColor: color,
  };
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      size = 'medium',
      variant = 'surface',
      color = 'default',
      asChild = false,
      className,
      children,
      disablePadding = false,
      background,
      isPanel = false,
      disableNegativeMargins,
      divider,
      style,
      ...props
    },
    ref,
  ) => {
    const radixSize = sizeMapping[size];
    const radixVariant = variantMapping[variant];
    const theme = useThemeContext();

    // Use default accentColor on server to prevent hydration mismatch
    // Check if we're on the client to avoid SSR/client differences
    const isClient = typeof window !== 'undefined';
    const accentColor = isClient ? theme?.accentColor || 'blue' : 'blue';
    const { cssColor } = resolveColor(color, variant, accentColor);

    // Automatically disable negative margins when padding is disabled
    const shouldDisableNegativeMargins =
      disableNegativeMargins !== undefined ? disableNegativeMargins : disablePadding;

    // Generate divider classes
    const dividerClasses = divider
      ? Array.isArray(divider)
        ? divider.map((side) => `card_divider--${side}`)
        : [`card_divider--${divider}`]
      : [];

    const computedClassName = clsx(
      'card',
      `card_size--${size}`,
      `card_variant--${variant}`,
      `card_color--${cssColor}`,
      disablePadding && 'card_noPadding',
      isPanel && 'card_isPanel',
      shouldDisableNegativeMargins && 'card_disableNegativeMargins',
      background && 'card_hasCustomBackground',
      ...dividerClasses,
      className,
    );

    const computedStyle = {
      ...(background && {
        '--card-background-color': background,
      }),
      ...style,
    } as React.CSSProperties;

    return (
      <RadixCard
        ref={ref}
        size={radixSize as RadixCardProps['size']}
        variant={radixVariant as RadixCardProps['variant']}
        asChild={asChild}
        className={computedClassName}
        style={computedStyle}
        suppressHydrationWarning
        {...props}
      >
        {children}
      </RadixCard>
    );
  },
);
Card.displayName = 'Card';

export type CardHeaderSize = 'xsmall' | 'small' | 'medium' | 'large' | 'none' | 'inherit';

interface CardHeaderProps extends FlexProps {
  /**
   * Allow click handlers on CardHeader (common usage is clickable headers).
   * Radix Themes types for Flex don't always include DOM event handlers.
   */
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  /**
   * Allow overriding default gap used by the internal Flex.
   */
  gap?: FlexProps['gap'];
  /**
   * Convenience padding-bottom (design-system style). Accepts either a raw CSS value
   * (e.g. '12px') or a Radix space token like '3' -> var(--space-3).
   */
  pb?: string;
  cardTitle?: string | ReactNode;
  subtitle?: string | ReactNode;
  tagline?: string | ReactNode;
  description?: string | ReactNode;
  startSlot?: ReactNode;
  endSlot?: ReactNode;
  className?: string;
  size?: CardHeaderSize;
  style?: React.CSSProperties;
  divider?: boolean;
  children?: ReactNode;
  disableNegativeMargins?: boolean;
  /**
   * Sets fixed height via CSS variable --card-header-height.
   * If true, uses --card-header-height with fallback var(--space-9).
   * If string, uses the provided value directly for the CSS variable.
   * Default: undefined (disabled)
   */
  fixedHeight?: boolean | string;
  /**
   * Props to pass to the start slot wrapper div element.
   */
  startSlotProps?: HTMLAttributes<HTMLDivElement>;
  /**
   * Props to pass to the end slot wrapper div element.
   */
  endSlotProps?: HTMLAttributes<HTMLDivElement>;
  /**
   * Props to pass to the content Flex container.
   */
  contentProps?: Partial<FlexProps>;
  /**
   * Props to pass to the tagline Text component.
   */
  taglineProps?: Partial<TextProps>;
  /**
   * Props to pass to the title div element.
   */
  titleProps?: HTMLAttributes<HTMLDivElement>;
  /**
   * Props to pass to the subtitle div element.
   */
  subtitleProps?: HTMLAttributes<HTMLDivElement>;
  /**
   * Props to pass to the description Text component.
   */
  descriptionProps?: Partial<TextProps>;
  /**
   * Props to pass to the children Flex container.
   */
  childrenProps?: Partial<FlexProps>;
  align?: FlexProps['align'];
}

/**
 * CardHeader component for displaying card titles, subtitles, tagline, and optional slots.
 */
export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  (
    {
      cardTitle,
      subtitle,
      tagline,
      description,
      startSlot,
      endSlot,
      className,
      size = 'inherit',
      divider = false,
      disableNegativeMargins = false,
      fixedHeight,
      gap = '3',
      pb,
      children,
      style,
      startSlotProps,
      endSlotProps,
      contentProps,
      taglineProps,
      titleProps,
      subtitleProps,
      descriptionProps,
      childrenProps,
      align = 'center',
      ...rest
    },
    ref,
  ) => {
    const headerClassName = clsx(
      'card__header',
      `card__header_size--${size}`,
      divider && 'card__header_withDivider',
      disableNegativeMargins && 'card__header_noNegativeMargins',
      fixedHeight && 'card__header_fixedHeight',
      className,
    );

    // Set CSS variable for fixed height
    const computedStyle = {
      ...(fixedHeight && {
        '--card-header-height': typeof fixedHeight === 'string' ? fixedHeight : undefined,
      }),
      ...(pb && {
        paddingBottom: pb.match(/^\\d+$/) ? `var(--space-${pb})` : pb,
      }),
      ...style,
    } as React.CSSProperties;

    // // If children are provided, use the simple version
    // if (children) {
    //   return (
    //     <Flex ref={ref} className={headerClassName} style={computedStyle} {...rest}>
    //       {children}
    //     </Flex>
    //   );
    // }

    // Use the structured version with cardTitle, subtitle, etc.
    // Extract className from slot props to merge with existing classes
    const { className: startSlotClassName, ...restStartSlotProps } = startSlotProps || {};
    const { className: endSlotClassName, ...restEndSlotProps } = endSlotProps || {};
    const { className: contentClassName, ...restContentProps } = contentProps || {};
    const { className: taglineClassName, ...restTaglineProps } = taglineProps || {};
    const { className: titleClassName, ...restTitleProps } = titleProps || {};
    const { className: subtitleClassName, ...restSubtitleProps } = subtitleProps || {};
    const { className: descriptionClassName, ...restDescriptionProps } = descriptionProps || {};
    const { className: childrenClassName, ...restChildrenProps } = childrenProps || {};

    return (
      <Flex
        ref={ref}
        gap={gap}
        align={align}
        className={headerClassName}
        style={computedStyle}
        {...rest}
      >
        {startSlot && (
          <Flex
            className={clsx('card__header__start-slot', startSlotClassName)}
            {...restStartSlotProps}
          >
            {startSlot}
          </Flex>
        )}
        <Flex
          direction='column'
          className={clsx('card__header__content', contentClassName)}
          {...restContentProps}
        >
          {tagline && (
            <Text
              as='span'
              size='tagline'
              className={clsx('card__header__tagline', taglineClassName)}
              {...restTaglineProps}
            >
              {tagline}
            </Text>
          )}
          {cardTitle && (
            <Flex
              className={clsx(
                'card__header__title',
                `card__header__title_size--${size}`,
                titleClassName,
              )}
              {...restTitleProps}
            >
              {cardTitle}
            </Flex>
          )}
          {subtitle && (
            <Flex
              className={clsx('card__header__subtitle', subtitleClassName)}
              {...restSubtitleProps}
            >
              {subtitle}
            </Flex>
          )}
          {description && (
            <Text
              color='secondary'
              className={clsx('card__header__description', descriptionClassName)}
              as='span'
              {...restDescriptionProps}
            >
              {description}
            </Text>
          )}
          {children && (
            <Flex
              className={clsx('card__header__children', childrenClassName)}
              {...restChildrenProps}
            >
              {children}
            </Flex>
          )}
        </Flex>
        {endSlot && (
          <Flex className={clsx('card__header__end-slot', endSlotClassName)} {...restEndSlotProps}>
            {endSlot}
          </Flex>
        )}
      </Flex>
    );
  },
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={clsx('card__title', className)} {...props} />
  ),
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={clsx('card__description', className)} {...props} />
  ),
);
CardDescription.displayName = 'CardDescription';

interface CardContentProps extends FlexProps {
  /**
   * Disables negative margins for edge-to-edge layout.
   */
  disableNegativeMargins?: boolean;
  /**
   * Disables padding for the content. Adds the class 'card__content_noPadding'.
   */
  disablePadding?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: ReactNode;
}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  (
    {
      className,
      disableNegativeMargins = false,
      disablePadding = false,
      children,
      style,
      ...props
    },
    ref,
  ) => (
    <Flex
      direction='column'
      ref={ref}
      className={clsx(
        'card__content',
        disableNegativeMargins && 'card__content_noNegativeMargins',
        disablePadding && 'card__content_noPadding',
        className,
      )}
      style={style}
      {...props}
    >
      {children}
    </Flex>
  ),
);
CardContent.displayName = 'CardContent';

interface CardFooterProps extends FlexProps {
  /**
   * Disables negative margins for edge-to-edge layout.
   */
  disableNegativeMargins?: boolean;
  className?: string;
  children?: ReactNode;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, disableNegativeMargins = false, children, ...props }, ref) => (
    <Flex
      ref={ref}
      className={clsx(
        'card__footer',
        disableNegativeMargins && 'card__footer_noNegativeMargins',
        className,
      )}
      {...props}
    >
      {children}
    </Flex>
  ),
);
CardFooter.displayName = 'CardFooter';
