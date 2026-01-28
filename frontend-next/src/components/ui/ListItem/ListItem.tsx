import clsx from 'clsx';
import React, { type ElementType, forwardRef, type ReactNode } from 'react';
import type { FlexProps, TextProps } from '@/components/ui';
import { Flex, Kbd, Text, type TextSize } from '@/components/ui';

// Size order for mapping logic (smallest to largest)
const sizeOrder: TextSize[] = [
  '3xsmall',
  '2xsmall',
  'xsmall',
  'small',
  'medium',
  'default',
  'large',
  'xlarge',
  '2xlarge',
  '3xlarge',
  'lead',
  'tagline',
  'subtitle',
  'caption',
  'label',
];

/**
 * Get secondary size by reducing primary size by one step
 */
function getSecondarySize(primarySize: TextSize): TextSize {
  const index = sizeOrder.indexOf(primarySize);
  if (index > 0) {
    return sizeOrder[index - 1];
  }
  return '3xsmall'; // Minimum size fallback
}

export type ListItemProps<T extends ElementType = typeof Flex> = {
  as?: T;
  component?: T; // Material-UI compatibility
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  hotkey?: ReactNode;
  primary?: ReactNode;
  secondary?: ReactNode;
  children?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler;
  href?: string;
  inverse?: boolean;
  tabIndex?: number;
  disableHoverEffect?: boolean;
  noPadding?: boolean; // Remove padding for better composition with other components (e.g., DropdownMenuItem)
  size?: TextSize; // Base size - will be mapped to primary, secondary gets one step smaller
  primarySize?: TextSize; // Override size for primary text
  secondarySize?: TextSize; // Override size for secondary text
  primaryProps?: Partial<TextProps>; // Props to pass to primary Text component
  secondaryProps?: Partial<TextProps>; // Props to pass to secondary Text component
  startSlotProps?: Partial<FlexProps>; // Props to pass to start slot Flex container
  endSlotProps?: Partial<FlexProps>; // Props to pass to end slot Flex container
  contentProps?: Partial<FlexProps>; // Props to pass to content Flex container
} & Omit<
  T extends typeof Flex ? FlexProps : React.ComponentPropsWithoutRef<T>,
  | 'as'
  | 'component'
  | 'children'
  | 'className'
  | 'onClick'
  | 'href'
  | 'tabIndex'
  | 'primarySize'
  | 'secondarySize'
  | 'primaryProps'
  | 'secondaryProps'
  | 'startSlotProps'
  | 'endSlotProps'
  | 'contentProps'
>;

/**
 * Universal ListItem component for use in lists, menus, navigation, etc.
 * By default uses Flex component and inherits all Flex props (ml, gap, align, etc.)
 */
function ListItemComponent<T extends ElementType = typeof Flex>(
  props: ListItemProps<T>,
  ref: React.ForwardedRef<unknown>,
) {
  const {
    as: Component,
    component, // Material-UI fallback
    startIcon,
    endIcon,
    hotkey,
    primary,
    secondary,
    children,
    selected = false,
    disabled = false,
    className,
    onClick,
    href,
    tabIndex,
    inverse = false,
    size,
    primarySize,
    secondarySize,
    primaryProps,
    secondaryProps,
    startSlotProps,
    endSlotProps,
    contentProps,
    disableHoverEffect = false,
    noPadding = false,
    ...rest
  } = props;

  // Use component as fallback for as, then Flex as default
  const ActualComponent = Component || component || Flex;

  // Calculate sizes: use explicit sizes if provided, otherwise use size mapping
  const computedPrimarySize = primarySize || size;
  const computedSecondarySize = secondarySize || (size ? getSecondarySize(size) : undefined);

  const listItemContent = (
    <>
      {startIcon && (
        <Flex className='list-item__icon list-item__icon--start' {...startSlotProps}>
          {startIcon}
        </Flex>
      )}
      {(primary || secondary || children) && (
        <Flex direction='column' className='list-item__content' {...contentProps}>
          {primary || secondary ? (
            <>
              {primary && (
                <Text
                  as={'span'}
                  size={computedPrimarySize}
                  className='list-item__primary'
                  {...primaryProps}
                >
                  {primary}
                </Text>
              )}
              {secondary && (
                <Text
                  as={'span'}
                  size={computedSecondarySize}
                  className='list-item__secondary'
                  {...secondaryProps}
                >
                  {secondary}
                </Text>
              )}
            </>
          ) : (
            children
          )}
        </Flex>
      )}
      {(() => {
        const hotkeyText =
          typeof hotkey === 'string' || typeof hotkey === 'number' ? String(hotkey) : '';
        return hotkeyText ? (
          <Kbd size='medium' hotkey={hotkeyText} className='list-item__hotkey' />
        ) : null;
      })()}
      {endIcon && (
        <Flex className='list-item__icon list-item__icon--end' {...endSlotProps}>
          {endIcon}
        </Flex>
      )}
    </>
  );

  const listItemClassName = clsx(
    'list-item',
    selected && 'list-item_selected',
    selected && 'active',
    disabled && 'list-item_disabled',
    !disabled && !disableHoverEffect && 'hover-effect',
    inverse && 'inverse',
    noPadding && 'list-item_no-padding',
    className, // This will include classes from parent (e.g., DropdownMenuItem)
  );

  const listItemProps = {
    className: listItemClassName,
    onClick: disabled ? undefined : onClick,
    href: href || undefined,
    tabIndex: typeof tabIndex === 'number' ? tabIndex : disabled ? -1 : 0,
    'aria-disabled': disabled || undefined,
    ...rest,
  };

  return (
    // @ts-expect-error - polymorphic component type inference
    <ActualComponent ref={ref} {...listItemProps}>
      {listItemContent}
    </ActualComponent>
  );
}

// Properly typed polymorphic component with forwardRef
// This ensures WebStorm and TypeScript can infer props correctly
// Using ForwardRefExoticComponent with default props type for better IDE support
export const ListItem = forwardRef(ListItemComponent) as React.ForwardRefExoticComponent<
  ListItemProps<typeof Flex>
>;

// TypeScript: the polymorphic generic signature above loses static fields like displayName.
(ListItem as unknown as { displayName?: string }).displayName = 'ListItem';

export default ListItem;
