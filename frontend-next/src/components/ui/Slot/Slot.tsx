import { Slot as RadixSlot, Slottable as RadixSlottable } from '@radix-ui/themes';
import type { RadixSlotProps, RadixSlottableProps } from '@/types/radix-ui';

/**
 * Slot and Slottable components - wrappers around Radix UI Slot components
 * Provides composition utilities for building flexible component APIs
 */

export type SlotProps = RadixSlotProps;
export type SlottableProps = RadixSlottableProps;

const Slot = (props: SlotProps) => {
  return <RadixSlot {...props} />;
};

const Slottable = (props: SlottableProps) => {
  return <RadixSlottable {...props} />;
};

Slot.displayName = 'Slot';
Slottable.displayName = 'Slottable';

export { Slot, Slottable };
