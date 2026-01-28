'use client';

import * as ContextMenuPrimitive from '@radix-ui/themes/components/context-menu';
import clsx from 'clsx';
import { forwardRef } from 'react';
import type {
  RadixContextMenuContentProps,
  RadixContextMenuItemProps,
  RadixContextMenuLabelProps,
  RadixContextMenuRootProps,
  RadixContextMenuSeparatorProps,
  RadixContextMenuSubContentProps,
  RadixContextMenuSubProps,
  RadixContextMenuSubTriggerProps,
  RadixContextMenuTriggerProps,
} from '@/types/radix-ui';

/**
 * ContextMenu components - wrapper around Radix UI ContextMenu
 * Provides right-click context menus with nested submenus
 */

export type ContextMenuRootProps = RadixContextMenuRootProps;
export type ContextMenuTriggerProps = RadixContextMenuTriggerProps & { asChild?: boolean };
export type ContextMenuContentProps = RadixContextMenuContentProps;
export type ContextMenuItemProps = RadixContextMenuItemProps;
export type ContextMenuSeparatorProps = RadixContextMenuSeparatorProps;
export type ContextMenuLabelProps = RadixContextMenuLabelProps;
export type ContextMenuSubProps = RadixContextMenuSubProps;
export type ContextMenuSubTriggerProps = RadixContextMenuSubTriggerProps & { asChild?: boolean };
export type ContextMenuSubContentProps = RadixContextMenuSubContentProps;

const ContextMenuRoot = ({ children, ...props }: ContextMenuRootProps & { className?: string }) => {
  const className = typeof props.className === 'string' ? props.className : undefined;
  // Radix Themes ContextMenu.Root does not render a DOM element, so it can't accept className/ref.
  // We keep className support by wrapping in a div.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { className: _className, ...rest } = props as ContextMenuRootProps & { className?: string };
  return (
    <div className={clsx('context-menu', className)}>
      <ContextMenuPrimitive.Root {...rest}>{children}</ContextMenuPrimitive.Root>
    </div>
  );
};

const ContextMenuTrigger = forwardRef<HTMLButtonElement, ContextMenuTriggerProps>(
  ({ className, ...props }, ref) => {
    return (
      <ContextMenuPrimitive.Trigger
        ref={ref}
        className={clsx('context-menu__trigger', className)}
        {...props}
      />
    );
  },
);

const ContextMenuContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(
  ({ className, ...props }, ref) => {
    return (
      <ContextMenuPrimitive.Content
        ref={ref}
        className={clsx('context-menu__content', className)}
        {...props}
      />
    );
  },
);

const ContextMenuItem = forwardRef<HTMLDivElement, ContextMenuItemProps>(
  ({ className, ...props }, ref) => {
    return (
      <ContextMenuPrimitive.Item
        ref={ref}
        className={clsx('context-menu__item', className)}
        {...props}
      />
    );
  },
);

const ContextMenuSeparator = forwardRef<HTMLDivElement, ContextMenuSeparatorProps>(
  ({ className, ...props }, ref) => {
    return (
      <ContextMenuPrimitive.Separator
        ref={ref}
        className={clsx('context-menu__separator', className)}
        {...props}
      />
    );
  },
);

const ContextMenuLabel = forwardRef<HTMLDivElement, ContextMenuLabelProps>(
  ({ className, ...props }, ref) => {
    return (
      <ContextMenuPrimitive.Label
        ref={ref}
        className={clsx('context-menu__label', className)}
        {...props}
      />
    );
  },
);

const ContextMenuSub = ({ children, ...props }: ContextMenuSubProps & { className?: string }) => {
  const className = typeof props.className === 'string' ? props.className : undefined;
  // Radix Themes ContextMenu.Sub does not render a DOM element, so it can't accept className/ref.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { className: _className, ...rest } = props as ContextMenuSubProps & { className?: string };
  return (
    <div className={clsx('context-menu__sub', className)}>
      <ContextMenuPrimitive.Sub {...rest}>{children}</ContextMenuPrimitive.Sub>
    </div>
  );
};

const ContextMenuSubTrigger = forwardRef<HTMLDivElement, ContextMenuSubTriggerProps>(
  ({ className, ...props }, ref) => {
    return (
      <ContextMenuPrimitive.SubTrigger
        ref={ref}
        className={clsx('context-menu__sub-trigger', className)}
        {...props}
      />
    );
  },
);

const ContextMenuSubContent = forwardRef<HTMLDivElement, ContextMenuSubContentProps>(
  ({ className, ...props }, ref) => {
    return (
      <ContextMenuPrimitive.SubContent
        ref={ref}
        className={clsx('context-menu__sub-content', className)}
        {...props}
      />
    );
  },
);

ContextMenuRoot.displayName = 'ContextMenuRoot';
ContextMenuTrigger.displayName = 'ContextMenuTrigger';
ContextMenuContent.displayName = 'ContextMenuContent';
ContextMenuItem.displayName = 'ContextMenuItem';
ContextMenuSeparator.displayName = 'ContextMenuSeparator';
ContextMenuLabel.displayName = 'ContextMenuLabel';
ContextMenuSub.displayName = 'ContextMenuSub';
ContextMenuSubTrigger.displayName = 'ContextMenuSubTrigger';
ContextMenuSubContent.displayName = 'ContextMenuSubContent';

export {
  ContextMenuRoot,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuLabel,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
};
