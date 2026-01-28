'use client';

import { HoverCard as RadixHoverCard } from '@radix-ui/themes';
import clsx from 'clsx';
import type { ComponentPropsWithoutRef, ElementRef } from 'react';
import { forwardRef } from 'react';

/**
 * HoverCard components - wrappers around Radix UI HoverCard
 * Provides all functionality of the original components while allowing
 * for centralized customization and future extensions.
 */

export type HoverCardRootProps = ComponentPropsWithoutRef<typeof RadixHoverCard.Root>;
export type HoverCardTriggerProps = ComponentPropsWithoutRef<typeof RadixHoverCard.Trigger> & {
  asChild?: boolean;
};
export type HoverCardContentProps = ComponentPropsWithoutRef<typeof RadixHoverCard.Content>;

const HoverCardRoot = ({ children, ...props }: HoverCardRootProps & { className?: string }) => {
  const className = typeof props.className === 'string' ? props.className : undefined;
  // Radix Themes HoverCard.Root does not render a DOM element, so it can't accept className/ref.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { className: _className, ...rest } = props as HoverCardRootProps & { className?: string };
  return (
    <div className={clsx('hover-card', className)}>
      <RadixHoverCard.Root {...rest}>{children}</RadixHoverCard.Root>
    </div>
  );
};

const HoverCardTrigger = forwardRef<
  ElementRef<typeof RadixHoverCard.Trigger>,
  HoverCardTriggerProps
>(({ className, ...props }, ref) => {
  return (
    <RadixHoverCard.Trigger
      ref={ref}
      className={clsx('hover-card__trigger', className)}
      {...props}
    />
  );
});

const HoverCardContent = forwardRef<
  ElementRef<typeof RadixHoverCard.Content>,
  HoverCardContentProps
>(({ className, ...props }, ref) => {
  return (
    <RadixHoverCard.Content
      ref={ref}
      className={clsx('hover-card__content', className)}
      {...props}
    />
  );
});

HoverCardRoot.displayName = 'HoverCardRoot';
HoverCardTrigger.displayName = 'HoverCardTrigger';
HoverCardContent.displayName = 'HoverCardContent';

export { HoverCardRoot, HoverCardTrigger, HoverCardContent };
