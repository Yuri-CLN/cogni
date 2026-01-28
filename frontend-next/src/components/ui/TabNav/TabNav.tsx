'use client';

import { TabNav as RadixTabNav } from '@radix-ui/themes';
import clsx from 'clsx';
import React, { type ElementType, type ReactNode } from 'react';

export type TabNavRootProps = React.ComponentProps<typeof RadixTabNav.Root>;

interface BaseTabNavLinkProps {
  children?: ReactNode;
  as?: ElementType;
  component?: ElementType;
}

export type TabNavLinkProps<T extends ElementType = 'button'> = BaseTabNavLinkProps &
  Omit<React.ComponentProps<T>, keyof BaseTabNavLinkProps> &
  Omit<React.ComponentProps<typeof RadixTabNav.Link>, 'asChild'>;

/**
 * TabNav — simple wrapper for Radix Themes TabNav. In the future, this component will be extended and adapted for the project design system.
 *
 * Usage example:
 * ```tsx
 * import { TabNav } from '@/components/ui/TabNav';
 *
 * <TabNav.Root>
 *   <TabNav.Link href="#tab1">Tab 1</TabNav.Link>
 *   <TabNav.Link href="#tab2">Tab 2</TabNav.Link>
 *   <TabNav.Link href="#tab3">Tab 3</TabNav.Link>
 * </TabNav.Root>
 * ```
 */

export const TabNavRoot: React.FC<TabNavRootProps> = ({ className, ...props }) => {
  return <RadixTabNav.Root className={clsx('tab-nav__root', className)} {...props} />;
};

/**
 * TabNavLink — polymorphic wrapper for Radix Themes TabNav.Link.
 */
export const TabNavLink = React.forwardRef(
  <T extends ElementType = 'button'>(
    { as: Component, component, children, className, ...props }: TabNavLinkProps<T>,
    ref: React.ForwardedRef<unknown>,
  ) => {
    const ActualComponent = Component || component || 'button';
    const computedClassName = clsx('tab-nav__link', className);

    if (ActualComponent !== 'button') {
      return (
        <RadixTabNav.Link asChild className={computedClassName} {...props}>
          <ActualComponent>{children}</ActualComponent>
        </RadixTabNav.Link>
      );
    }

    return (
      <RadixTabNav.Link ref={ref} className={computedClassName} {...props}>
        {children}
      </RadixTabNav.Link>
    );
  },
);

TabNavLink.displayName = 'TabNavLink';

// Export the main TabNav component as an object with sub-components
export const TabNav = {
  Root: TabNavRoot,
  Link: TabNavLink,
};
