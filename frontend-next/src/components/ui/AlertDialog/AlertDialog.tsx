'use client';

import * as AlertDialogPrimitive from '@radix-ui/themes/components/alert-dialog';
import clsx from 'clsx';
import { forwardRef } from 'react';
import type {
  RadixAlertDialogActionProps,
  RadixAlertDialogCancelProps,
  RadixAlertDialogContentProps,
  RadixAlertDialogDescriptionProps,
  RadixAlertDialogRootProps,
  RadixAlertDialogTitleProps,
  RadixAlertDialogTriggerProps,
} from '@/types/radix-ui';

/**
 * AlertDialog components - wrapper around Radix UI AlertDialog
 * Provides modal dialogs for important actions requiring user confirmation
 */

export type AlertDialogRootProps = RadixAlertDialogRootProps;
export type AlertDialogTriggerProps = RadixAlertDialogTriggerProps;
export type AlertDialogContentProps = RadixAlertDialogContentProps;
export type AlertDialogTitleProps = RadixAlertDialogTitleProps;
export type AlertDialogDescriptionProps = RadixAlertDialogDescriptionProps;
export type AlertDialogActionProps = RadixAlertDialogActionProps;
export type AlertDialogCancelProps = RadixAlertDialogCancelProps;

const AlertDialogRoot = ({ children, ...props }: AlertDialogRootProps & { className?: string }) => {
  const className = typeof props.className === 'string' ? props.className : undefined;
  // Radix Themes AlertDialog.Root does not render a DOM element, so it can't accept className/ref.
  // We keep className support by wrapping in a div.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { className: _className, ...rest } = props as AlertDialogRootProps & { className?: string };
  return (
    <div className={clsx('alert-dialog', className)}>
      <AlertDialogPrimitive.Root {...rest}>{children}</AlertDialogPrimitive.Root>
    </div>
  );
};

const AlertDialogTrigger = forwardRef<HTMLButtonElement, AlertDialogTriggerProps>(
  ({ className, ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Trigger
        ref={ref}
        className={clsx('alert-dialog__trigger', className)}
        {...props}
      />
    );
  },
);

const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(
  ({ className, ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Content
        ref={ref}
        className={clsx('alert-dialog__content', className)}
        {...props}
      />
    );
  },
);

const AlertDialogTitle = forwardRef<HTMLHeadingElement, AlertDialogTitleProps>(
  ({ className, ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Title
        ref={ref}
        className={clsx('alert-dialog__title', className)}
        {...props}
      />
    );
  },
);

const AlertDialogDescription = forwardRef<HTMLParagraphElement, AlertDialogDescriptionProps>(
  ({ className, ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Description
        ref={ref}
        className={clsx('alert-dialog__description', className)}
        {...props}
      />
    );
  },
);

const AlertDialogAction = forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  ({ className, ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Action
        ref={ref}
        className={clsx('alert-dialog__action', className)}
        {...props}
      />
    );
  },
);

const AlertDialogCancel = forwardRef<HTMLButtonElement, AlertDialogCancelProps>(
  ({ className, ...props }, ref) => {
    return (
      <AlertDialogPrimitive.Cancel
        ref={ref}
        className={clsx('alert-dialog__cancel', className)}
        {...props}
      />
    );
  },
);

AlertDialogRoot.displayName = 'AlertDialogRoot';
AlertDialogTrigger.displayName = 'AlertDialogTrigger';
AlertDialogContent.displayName = 'AlertDialogContent';
AlertDialogTitle.displayName = 'AlertDialogTitle';
AlertDialogDescription.displayName = 'AlertDialogDescription';
AlertDialogAction.displayName = 'AlertDialogAction';
AlertDialogCancel.displayName = 'AlertDialogCancel';

export {
  AlertDialogRoot,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
