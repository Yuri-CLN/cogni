'use client';

import type { ReactNode } from 'react';
import { toast as sonnerToast } from 'sonner';

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info' | 'destructive';
export type ToastActionElement = ReactNode | { label: string; onClick: () => void };

export type ToastOptions = {
  title?: ReactNode;
  description?: ReactNode;
  action?: ToastActionElement;
  variant?: ToastVariant;
  icon?: ReactNode;
  duration?: number;
};

type ToastArgs = [ToastOptions] | [ReactNode, ToastOptions?];

const isOptionsObject = (value: unknown): value is ToastOptions => {
  if (!value || typeof value !== 'object') return false;
  return (
    'title' in value ||
    'description' in value ||
    'action' in value ||
    'variant' in value ||
    'icon' in value ||
    'duration' in value
  );
};

const normalizeArgs = (args: ToastArgs) => {
  const [first, second] = args;
  if (isOptionsObject(first) && !second) {
    return { title: first.title, options: first };
  }
  return { title: first as ReactNode, options: second };
};

const normalizeAction = (action?: ToastActionElement) => {
  if (!action || typeof action !== 'object') return undefined;
  if ('label' in action && typeof action.label === 'string' && 'onClick' in action) {
    const onClick = action.onClick as () => void;
    if (typeof onClick === 'function') {
      return { label: action.label, onClick };
    }
  }
  return undefined;
};

const resolveMethod = (variant?: ToastVariant | 'loading') => {
  switch (variant) {
    case 'success':
      return sonnerToast.success;
    case 'error':
      return sonnerToast.error;
    case 'warning':
      return sonnerToast.warning;
    case 'info':
      return sonnerToast.info;
    case 'destructive':
      return sonnerToast.error;
    case 'loading':
      return sonnerToast.loading;
    default:
      return sonnerToast;
  }
};

const createToast = (...args: ToastArgs) => {
  const { title, options } = normalizeArgs(args);
  const variant = options?.variant;
  const method = resolveMethod(variant);
  const message = title ?? options?.description ?? '';

  return method(message, {
    description: options?.description,
    action: normalizeAction(options?.action),
    duration: options?.duration,
    icon: options?.icon,
  });
};

const createVariantToast =
  (variant: ToastVariant | 'loading') =>
  (...args: ToastArgs) => {
    const { title, options } = normalizeArgs(args);
    const method = resolveMethod(variant);
    const message = title ?? options?.description ?? '';

    return method(message, {
      description: options?.description,
      action: normalizeAction(options?.action),
      duration: options?.duration,
      icon: options?.icon,
    });
  };

function useToast() {
  return {
    toast: createToast,
    info: createVariantToast('info'),
    success: createVariantToast('success'),
    error: createVariantToast('error'),
    warning: createVariantToast('warning'),
    destructive: createVariantToast('destructive'),
    loading: createVariantToast('loading'),
    dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
  };
}

const toast = {
  toast: createToast,
  info: createVariantToast('info'),
  success: createVariantToast('success'),
  error: createVariantToast('error'),
  warning: createVariantToast('warning'),
  destructive: createVariantToast('destructive'),
  loading: createVariantToast('loading'),
  dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
};

export { useToast, toast };
