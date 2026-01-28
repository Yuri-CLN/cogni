'use client';

import { Tabs as RadixTabs, useThemeContext } from '@radix-ui/themes';
import clsx from 'clsx';
import React from 'react';
import { Flex } from '../Flex';
import { isAllowedColor } from '@/utils/colorUtils';

export type TabsSize = 'small' | 'medium' | 'large';
// Semantic design system colors
export type TabsSemanticColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error';
// Combined type: semantic colors + direct Radix UI colors (as string since Tabs uses string)
export type TabsColor = TabsSemanticColor | (string & {});

export interface TabsRootProps {
  children: React.ReactNode;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface TabsListProps {
  children: React.ReactNode;
  size?: TabsSize;
  color?: TabsColor;
  className?: string;
  highContrast?: boolean;
  style?: React.CSSProperties;
}

export interface TabsTriggerProps {
  children: React.ReactNode;
  value: string;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export interface TabsContentProps {
  children: React.ReactNode;
  value: string;
  className?: string;
  style?: React.CSSProperties;
}

const sizeMapping: Record<TabsSize, '1' | '2'> = {
  small: '1',
  medium: '2',
  large: '2', // Radix Themes Tabs only has size 1 and 2
};

function resolveColor(color: TabsColor, accentColor?: string): string | undefined {
  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return color;
  }

  // Handle semantic design system colors
  switch (color) {
    case 'primary':
      return accentColor || 'cyan';
    case 'secondary':
      return 'gray';
    case 'success':
      return 'jade';
    case 'warning':
      return 'amber';
    case 'error':
      return 'crimson';
    case 'default':
    default:
      return undefined; // Use default Radix color
  }
}

/**
 * TabsRoot — wrapper for Radix Themes Tabs.Root.
 * Contains all the parts of a tabs component.
 */
export const TabsRoot: React.FC<TabsRootProps> = ({
  children,
  defaultValue,
  value,
  onValueChange,
  className,
  style,
}) => {
  return (
    <RadixTabs.Root
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
      className={clsx('tabs__root', className)}
      style={style}
    >
      {children}
    </RadixTabs.Root>
  );
};

/**
 * TabsList — wrapper for Radix Themes Tabs.List.
 * Contains the triggers that are aligned along the edge of the active content.
 */
export const TabsList: React.FC<TabsListProps> = ({
  children,
  size = 'medium',
  color = 'default',
  highContrast = false,
  className,
  style,
  ...props
}) => {
  const theme = useThemeContext();
  const accentColor = theme?.accentColor || 'cyan';

  const mappedSize = sizeMapping[size];
  const resolvedColor = resolveColor(color, accentColor);

  return (
    <RadixTabs.List
      highContrast={highContrast}
      size={mappedSize}
      className={clsx(
        'tabs__list',
        `tabs__list_size--${size}`,
        `tabs__list_color--${color}`,
        className,
      )}
      style={{
        ...(resolvedColor && ({ '--accent-color': resolvedColor } as React.CSSProperties)),
        ...style,
      }}
      {...props}
    >
      {children}
    </RadixTabs.List>
  );
};

/**
 * TabsTrigger — wrapper for Radix Themes Tabs.Trigger.
 * The button that activates its associated content.
 */
export const TabsTrigger: React.FC<TabsTriggerProps> = ({
  children,
  value,
  disabled = false,
  className,
  icon,
}) => (
  <RadixTabs.Trigger
    value={value}
    disabled={disabled}
    className={clsx('tabs__trigger', disabled && 'tabs__trigger_disabled', className)}
  >
    {icon ? (
      <Flex align='center' gap='2'>
        {icon}
        {children}
      </Flex>
    ) : (
      children
    )}
  </RadixTabs.Trigger>
);

/**
 * TabsContent — wrapper for Radix Themes Tabs.Content.
 * Contains the content associated with each trigger.
 */
export const TabsContent: React.FC<TabsContentProps> = ({ children, value, className, style }) => (
  <RadixTabs.Content value={value} className={clsx('tabs__content', className)} style={style}>
    {children}
  </RadixTabs.Content>
);

// Compound component
export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
};

TabsRoot.displayName = 'TabsRoot';
TabsList.displayName = 'TabsList';
TabsTrigger.displayName = 'TabsTrigger';
TabsContent.displayName = 'TabsContent';
