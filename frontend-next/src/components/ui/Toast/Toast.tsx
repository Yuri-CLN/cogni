'use client';

import * as ToastPrimitives from '@radix-ui/react-toast';
import React from 'react';

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ ...props }, ref) => (
  <ToastPrimitives.Viewport ref={ref} className='toast-viewport' {...props} />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info' | 'destructive';

const ToastRoot = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & { variant?: ToastVariant }
>(({ variant = 'default', ...props }, ref) => {
  const variantClass =
    variant !== 'default' ? `toast-root toast-root_variant--${variant}` : 'toast-root';
  return <ToastPrimitives.Root ref={ref} className={variantClass} {...props} />;
});
ToastRoot.displayName = 'ToastRoot';

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ ...props }, ref) => <ToastPrimitives.Action ref={ref} className='toast-action' {...props} />);
ToastAction.displayName = ToastPrimitives.Action.displayName;

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>((props, ref) => <ToastPrimitives.Close ref={ref} className='toast-close' {...props} />);
ToastClose.displayName = ToastPrimitives.Close.displayName;

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>((props, ref) => <ToastPrimitives.Title ref={ref} className='toast-title' {...props} />);
ToastTitle.displayName = ToastPrimitives.Title.displayName;

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>((props, ref) => (
  <ToastPrimitives.Description ref={ref} className='toast-description' {...props} />
));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

const ToastIcon = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  (props, ref) => <div ref={ref} className='toast-icon' {...props} />,
);
ToastIcon.displayName = 'ToastIcon';

export {
  ToastRoot,
  ToastProvider,
  ToastViewport,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
  ToastIcon,
};
