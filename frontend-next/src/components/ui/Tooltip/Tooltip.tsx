import { Tooltip as RadixTooltip, type TooltipProps as RadixTooltipProps } from '@radix-ui/themes';
import * as React from 'react';

export type TooltipProps = RadixTooltipProps;

/**
 * Tooltip — simple wrapper for Radix Themes Tooltip. In the future, this component will be extended and adapted for the project design system.
 */
export const Tooltip: React.FC<TooltipProps> = (props) => {
  return <RadixTooltip {...props} />;
};
