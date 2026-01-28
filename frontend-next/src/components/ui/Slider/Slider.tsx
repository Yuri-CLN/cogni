'use client';

import { Slider as RadixSlider } from '@radix-ui/themes';
import clsx from 'clsx';
import { forwardRef } from 'react';
import type { RadixSliderProps } from '@/types/radix-ui';

/**
 * Slider component - wrapper around Radix UI Slider
 * Provides range input controls for selecting numeric values
 */
export type SliderProps = RadixSliderProps;

const Slider = forwardRef<HTMLSpanElement, SliderProps>(({ className, ...props }, ref) => {
  return <RadixSlider ref={ref} className={clsx('slider', className)} {...props} />;
});

Slider.displayName = 'Slider';

export { Slider };
