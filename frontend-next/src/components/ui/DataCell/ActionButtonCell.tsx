'use client';

import React from 'react';
import { Button, Skeleton } from '@/components/ui';
import type { ButtonColor } from '@/components/ui/Button/Button';

interface ActionButtonCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
  // Button props
  buttonVariant?:
    | 'contained'
    | 'outlined'
    | 'text'
    | 'link'
    | 'classic'
    | 'soft'
    | 'surface'
    | 'ghost';
  buttonSize?: 'small' | 'medium' | 'large' | 'xsmall';
  buttonColor?: ButtonColor;
  isIconOnly?: boolean;
  // Link props (if button should be a link)
  href?: string | ((row: Record<string, unknown>) => string);
  asLink?: 'next' | 'anchor';
  target?: string;
  // Icon
  icon?: React.ReactNode;
  // Aria label
  ariaLabel?: string | ((row: Record<string, unknown>) => string);
  // Row data for dynamic values
  row?: Record<string, unknown>;
}

function ActionButtonCell({
  value: _value,
  render,
  buttonVariant = 'ghost',
  buttonSize = 'small',
  buttonColor,
  isIconOnly = true,
  href,
  asLink,
  target,
  icon,
  ariaLabel,
  row,
}: ActionButtonCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Resolve dynamic values
  const resolvedHref = typeof href === 'function' ? (row ? href(row) : undefined) : href;
  const resolvedAriaLabel =
    typeof ariaLabel === 'function' ? (row ? ariaLabel(row) : 'Action') : ariaLabel || 'Action';

  const buttonProps: {
    variant: NonNullable<ActionButtonCellProps['buttonVariant']>;
    size: NonNullable<ActionButtonCellProps['buttonSize']>;
    isIconOnly: boolean;
    'aria-label': string;
    color?: ButtonColor;
    href?: string;
    asLink?: 'next' | 'anchor';
    target?: string;
  } = {
    variant: buttonVariant,
    size: buttonSize,
    isIconOnly,
    'aria-label': resolvedAriaLabel,
  };

  if (buttonColor) {
    buttonProps.color = buttonColor;
  }

  if (resolvedHref) {
    buttonProps.href = resolvedHref;
    buttonProps.asLink = asLink || 'next';
    if (target) {
      buttonProps.target = target;
    }
  }

  return <Button {...buttonProps}>{icon}</Button>;
}

/**
 * Skeleton for action button cell
 * Matches the size of a small icon-only button (typically 32px for small, 28px for xsmall)
 */
export function ActionButtonCellSkeleton({
  size = 'small',
}: {
  size?: 'small' | 'medium' | 'large' | 'xsmall';
}) {
  // Match button sizes: xsmall ~28px, small ~32px, medium ~36px, large ~40px
  const skeletonSize = {
    xsmall: 28,
    small: 32,
    medium: 36,
    large: 40,
  }[size];

  return (
    <Skeleton
      style={{
        width: `${skeletonSize}px`,
        height: `${skeletonSize}px`,
        borderRadius: '6px',
        flexShrink: 0,
      }}
    />
  );
}

export default ActionButtonCell;
