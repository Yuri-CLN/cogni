'use client';

import clsx from 'clsx';
import { forwardRef, type ReactNode, useMemo } from 'react';
import { type EntityType, getStatusConfig } from './config';
import type { BadgeColor, BadgeProps, BadgeVariant } from '@/components/ui';
import { Badge } from '@/components/ui';

export interface StatusChipProps extends Omit<BadgeProps, 'color' | 'variant'> {
  entityType?: EntityType;
  status: string;
  // Allow explicit override of mapped values
  color?: BadgeColor;
  variant?: BadgeVariant;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  // Allow custom label override
  label?: string;
}

/**
 * StatusChip - Universal status badge component
 *
 * Displays status badges with automatic mapping based on entity type and status.
 * Supports three levels of configuration priority:
 * 1. Explicit props (highest priority - overrides everything)
 * 2. Entity type specific override (if defined)
 * 3. Default status mapping (base level)
 *
 * @example
 * ```tsx
 * // Basic usage with default mapping
 * <StatusChip status="pending" />
 *
 * // With entity type (uses entity-specific override if available)
 * <StatusChip entityType="bid" status="DRAFT" />
 *
 * // Override specific props
 * <StatusChip entityType="bid" status="NEW" color="primary" />
 * ```
 */
export const StatusChip = forwardRef<HTMLDivElement, StatusChipProps>(
  (
    {
      entityType,
      status,
      color: explicitColor,
      variant: explicitVariant,
      startIcon: explicitStartIcon,
      endIcon: explicitEndIcon,
      label: explicitLabel,
      children,
      ...badgeProps
    },
    ref,
  ) => {
    // Get mapped configuration - memoize to prevent hydration mismatches
    const mappedConfig = useMemo(() => getStatusConfig(status, entityType), [status, entityType]);

    // Memoize icon to prevent hydration mismatches
    // Icons are created as functions in config, so we need to call them consistently
    // Memoize by status and entityType, not by the icon function itself
    const mappedIcon = useMemo(() => {
      return mappedConfig.icon ? mappedConfig.icon() : undefined;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, entityType]);

    // Priority: explicit props > mapped config
    const finalColor = explicitColor ?? mappedConfig.color ?? 'default';
    const finalVariant = explicitVariant ?? mappedConfig.variant ?? 'surface';
    const finalStartIcon = explicitStartIcon ?? mappedIcon;
    const finalEndIcon = explicitEndIcon;
    const finalLabel = explicitLabel ?? mappedConfig.label ?? status;
    const finalChildren = children ?? finalLabel;

    return (
      <Badge
        ref={ref}
        color={finalColor}
        variant={finalVariant}
        startIcon={finalStartIcon}
        endIcon={finalEndIcon}
        className={clsx('status-chip', badgeProps.className)}
        {...badgeProps}
      >
        {finalChildren}
      </Badge>
    );
  },
);

StatusChip.displayName = 'StatusChip';
