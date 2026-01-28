'use client';

import { type FC } from 'react';
import { MethodologyCounter } from './MethodologyCounter';
import { ListItem } from '@/components/ui';
import type { MethodologyComponent } from '@/config/common';

export interface MethodologyCounterItemProps {
  component: MethodologyComponent;
  value: number;
  min: number;
  onChange: (newValue: number) => void;
  disabled?: boolean;
}

export const MethodologyCounterItem: FC<MethodologyCounterItemProps> = ({
  component,
  value,
  min,
  onChange,
  disabled = false,
}) => {
  return (
    <ListItem
      disableHoverEffect
      primary={component.label}
      secondary={component.description}
      endIcon={
        <MethodologyCounter value={value} min={min} onChange={onChange} disabled={disabled} />
      }
      disabled={disabled}
      size='2xsmall'
    />
  );
};
