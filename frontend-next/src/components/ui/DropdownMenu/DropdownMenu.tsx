import { DropdownMenu as RadixDropdownMenu } from '@radix-ui/themes';
import clsx from 'clsx';
import * as React from 'react';

// Wrappers for Radix DropdownMenu to use ListItem as asChild
export const DropdownMenu: React.FC<
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Root> & { className?: string }
> = ({ className, children, ...props }) => {
  const safeClassName = typeof className === 'string' ? className : undefined;
  // Radix Themes DropdownMenu.Root does not render a DOM element, so it can't accept className/ref.
  // Keep className support by wrapping in a div.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { className: _className, ...rest } = props as React.ComponentPropsWithoutRef<
    typeof RadixDropdownMenu.Root
  > & { className?: string };
  return (
    <div className={clsx('dropdown-menu', safeClassName)} suppressHydrationWarning>
      <RadixDropdownMenu.Root {...rest}>{children}</RadixDropdownMenu.Root>
    </div>
  );
};

export const DropdownMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Trigger>
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.Trigger
    ref={ref}
    className={clsx('dropdown-menu__trigger', className)}
    {...props}
  />
));
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

export const DropdownMenuContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Content>
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.Content
    ref={ref}
    className={clsx('dropdown-menu__content', className)}
    {...props}
  />
));
DropdownMenuContent.displayName = 'DropdownMenuContent';

export const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Separator>
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.Separator
    ref={ref}
    className={clsx('dropdown-menu__separator', className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';

export const DropdownMenuLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Label>
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.Label
    ref={ref}
    className={clsx('dropdown-menu__label', className)}
    {...props}
  />
));
DropdownMenuLabel.displayName = 'DropdownMenuLabel';

export const DropdownMenuGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Group>
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.Group
    ref={ref}
    className={clsx('dropdown-menu__group', className)}
    {...props}
  />
));
DropdownMenuGroup.displayName = 'DropdownMenuGroup';

// Sub with asChild support
export const DropdownMenuSub: React.FC<
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Sub> & {
    asChild?: boolean;
    className?: string;
  }
> = ({ className, children, ...props }) => {
  const safeClassName = typeof className === 'string' ? className : undefined;
  // Radix Themes DropdownMenu.Sub does not render a DOM element, so it can't accept className/ref.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { className: _className, ...rest } = props as React.ComponentPropsWithoutRef<
    typeof RadixDropdownMenu.Sub
  > & { className?: string };
  return (
    <div className={clsx('dropdown-menu__sub', safeClassName)}>
      <RadixDropdownMenu.Sub {...rest}>{children}</RadixDropdownMenu.Sub>
    </div>
  );
};
DropdownMenuSub.displayName = 'DropdownMenuSub';

// SubTrigger with asChild support for ListItem
export const DropdownMenuSubTrigger = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.SubTrigger> & {
    asChild?: boolean;
  }
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.SubTrigger
    ref={ref}
    className={clsx('dropdown-menu__sub-trigger', className)}
    {...props}
  />
));
DropdownMenuSubTrigger.displayName = 'DropdownMenuSubTrigger';

export const DropdownMenuSubContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.SubContent>
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.SubContent
    ref={ref}
    className={clsx('dropdown-menu__sub-content', className)}
    {...props}
  />
));
DropdownMenuSubContent.displayName = 'DropdownMenuSubContent';

// Item with asChild support for ListItem
export const DropdownMenuItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Item> & {
    asChild?: boolean;
  }
>(({ className, ...props }, ref) => (
  <RadixDropdownMenu.Item ref={ref} className={clsx('dropdown-menu__item', className)} {...props} />
));
DropdownMenuItem.displayName = 'DropdownMenuItem';

// Usage example:
// <DropdownMenu>
//   <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
//   <DropdownMenuContent>
//     <DropdownMenuItem asChild>
//       <ListItem startIcon={<Icon />} primary="Item 1" hotkey="⌘1" />
//     </DropdownMenuItem>
//     <DropdownMenuSeparator />
//     <DropdownMenuItem asChild>
//       <ListItem primary="Item 2" />
//     </DropdownMenuItem>
//   </DropdownMenuContent>
// </DropdownMenu>
