'use client';

import { IconInfoCircle } from '@tabler/icons-react';
import { type FC, forwardRef, useMemo } from 'react';
import type { CustomMethodologyComponents } from '@/components/Shared/FileUpload/types';
import type { StatusChipProps } from '@/components/ui';
import { MethodologyTooltipContent, StatusChip, Tooltip } from '@/components/ui';
import { getMethodologyByValue } from '@/config/common';

export interface MethodologyBadgeProps extends Omit<StatusChipProps, 'entityType' | 'status'> {
  methodology: string;
  // Display mode: 'tier' (Basic, Tier 1) or 'label' (full label)
  displayMode?: 'tier' | 'label';
  // Show tooltip with full information (default: true)
  showTooltip?: boolean;
  // Show methodology components in tooltip (default: true)
  showComponents?: boolean;
  // Custom components for custom methodology
  customComponents?: CustomMethodologyComponents;
}

export const MethodologyBadge: FC<MethodologyBadgeProps> = forwardRef<
  HTMLDivElement,
  MethodologyBadgeProps
>(
  (
    {
      methodology,
      displayMode = 'tier',
      showTooltip = true,
      showComponents = true,
      customComponents,
      label,
      children,
      ...statusChipProps
    },
    ref,
  ) => {
    // Get methodology config for tier/label
    const methodologyConfig = useMemo(() => getMethodologyByValue(methodology), [methodology]);

    // Determine display text based on displayMode
    const displayText = useMemo(() => {
      return (
        label ??
        (displayMode === 'tier' ? methodologyConfig?.tier : methodologyConfig?.label) ??
        methodology
      );
    }, [label, displayMode, methodologyConfig, methodology]);

    // Render tooltip content (similar to MethodologySelect)
    const tooltipContent = useMemo(() => {
      if (!methodologyConfig) return null;
      return (
        <MethodologyTooltipContent
          methodology={methodology}
          showComponents={showComponents}
          customComponents={customComponents}
        />
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [methodologyConfig, methodology, showComponents, customComponents]);

    const chip = (
      <StatusChip
        ref={ref}
        entityType='methodology'
        status={methodology}
        endIcon={<IconInfoCircle />}
        {...statusChipProps}
      >
        {children ?? displayText}
      </StatusChip>
    );

    // Show tooltip if enabled and we have content
    if (showTooltip && tooltipContent) {
      return <Tooltip content={tooltipContent}>{chip}</Tooltip>;
    }

    return chip;
  },
);

MethodologyBadge.displayName = 'MethodologyBadge';
