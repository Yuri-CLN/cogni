'use client';

import clsx from 'clsx';
import * as React from 'react';
import { Divider, Flex, Grid } from '@/components/ui';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/Button';
import type { DividerColor, DividerSize } from '@/components/ui/Divider';

const BUTTON_GROUP_ROOT_NAME = 'ButtonGroupRoot';

// Context for sharing size between Root and children
interface ButtonGroupContextValue {
  size?: ButtonSize;
  variant?: ButtonVariant;
}

const ButtonGroupContext = React.createContext<ButtonGroupContextValue>({});

export type ButtonGroupSize = ButtonSize;
export type ButtonGroupVariant = ButtonVariant;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

type ButtonLikeProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  color?: unknown;
  className?: string;
  [key: string]: unknown;
};

function isButtonLikeElement(
  element: React.ReactElement,
): element is React.ReactElement<ButtonLikeProps> {
  const props = element.props;
  return isRecord(props) && ('variant' in props || 'color' in props);
}

export interface ButtonGroupRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Size of buttons in the group
   * @default 'medium'
   */
  size?: ButtonGroupSize;
  /**
   * Variant to be applied to all buttons in the group
   * This will override the variant prop of individual Button components
   * @default 'outlined'
   */
  variant?: ButtonGroupVariant;
  /**
   * Layout type for the button group
   * - 'flex': Flexible layout (default)
   * - 'grid': Grid layout with equal width buttons
   * @default 'flex'
   */
  layout?: 'flex' | 'grid';
  /**
   * Add dividers between buttons
   * @default false
   */
  dividers?: boolean;
  /**
   * Divider color (only used when dividers is true)
   * @default 'default'
   */
  dividerColor?: DividerColor;
  /**
   * Divider size (only used when dividers is true)
   * @default 'small'
   */
  dividerSize?: DividerSize;
  /**
   * Children - Button components
   */
  children?: React.ReactNode;
  /**
   * Additional CSS class name
   */
  className?: string;
}

const ButtonGroupRoot = React.forwardRef<HTMLDivElement, ButtonGroupRootProps>(
  (
    {
      size = 'medium',
      variant = 'outlined',
      layout = 'flex',
      dividers = false,
      dividerColor = 'default',
      dividerSize = 'small',
      children,
      className,
      ...rest
    },
    forwardedRef,
  ) => {
    const contextValue = React.useMemo(
      () => ({
        size,
        variant,
      }),
      [size, variant],
    );

    // Clone children and apply variant and size
    const childrenArray = React.Children.toArray(children);
    const buttonCount = React.Children.count(children);

    // Process children and add dividers if needed
    const processedChildren: React.ReactNode[] = [];

    React.Children.forEach(children, (child, index) => {
      if (!React.isValidElement(child)) {
        processedChildren.push(child);
        return;
      }

      // Check if child is a Button component by checking displayName or type
      const childType: unknown = child.type;
      const isButton =
        childType === Button ||
        (typeof childType === 'function' &&
          ((childType as { displayName?: unknown }).displayName === 'Button' ||
            (childType as { name?: unknown }).name === 'Button')) ||
        (isRecord(childType) &&
          (childType.displayName === 'Button' ||
            (typeof childType.render === 'function' &&
              (childType.render as { displayName?: unknown }).displayName === 'Button'))) ||
        // Check by props - if it has Button-specific props
        isButtonLikeElement(child);

      if (!isButton) {
        processedChildren.push(child);
        return;
      }

      const isFirst = index === 0;
      const isLast = index === childrenArray.length - 1;

      const childProps = child.props;
      const childClassName =
        isRecord(childProps) && typeof childProps.className === 'string'
          ? childProps.className
          : undefined;

      // Clone the Button with forced variant and size
      // Important: variant and size are forced to ensure consistency across the group
      const clonedButton = React.cloneElement(child as React.ReactElement<ButtonLikeProps>, {
        variant: variant, // Force variant - overrides individual button variant
        size: size, // Force size - overrides individual button size
        className: clsx(
          'button-group__item',
          isFirst && 'button-group__item--first',
          isLast && 'button-group__item--last',
          layout === 'grid' && 'button-group__item--grid',
          dividers && 'button-group__item--with-dividers',
          childClassName,
        ),
      });

      processedChildren.push(clonedButton);

      // Add divider after button (except for the last one)
      if (dividers && !isLast) {
        processedChildren.push(
          <Divider
            key={`divider-${index}`}
            orientation='vertical'
            color={dividerColor}
            size={dividerSize}
            className='button-group__divider'
          />,
        );
      }
    });

    const containerClassName = clsx(
      'button-group',
      `button-group_size--${size}`,
      `button-group_variant--${variant}`,
      `button-group_layout--${layout}`,
      dividers && 'button-group--with-dividers',
      className,
    );

    // Use Grid for equal width layout, Flex for flexible layout
    if (layout === 'grid') {
      // For grid layout with dividers, we need a more complex column setup
      // Buttons should be equal width (1fr), dividers should be auto
      let gridColumns: string;
      if (dividers) {
        // Create pattern: 1fr auto 1fr auto ... 1fr
        const columns: string[] = [];
        for (let i = 0; i < buttonCount; i++) {
          columns.push('1fr');
          if (i < buttonCount - 1) {
            columns.push('auto');
          }
        }
        gridColumns = columns.join(' ');
      } else {
        gridColumns = `repeat(${buttonCount}, 1fr)`;
      }

      return (
        <ButtonGroupContext.Provider value={contextValue}>
          <Grid ref={forwardedRef} className={containerClassName} columns={gridColumns} {...rest}>
            {processedChildren}
          </Grid>
        </ButtonGroupContext.Provider>
      );
    }

    return (
      <ButtonGroupContext.Provider value={contextValue}>
        <Flex ref={forwardedRef} className={containerClassName} {...rest}>
          {processedChildren}
        </Flex>
      </ButtonGroupContext.Provider>
    );
  },
);

ButtonGroupRoot.displayName = BUTTON_GROUP_ROOT_NAME;

// Export Root as default and named export
export { ButtonGroupRoot as Root, ButtonGroupRoot as ButtonGroup };

// Hook to use ButtonGroup context (for future use if needed)
export function useButtonGroupContext() {
  return React.useContext(ButtonGroupContext);
}
