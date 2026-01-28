'use client';

import { type FC } from 'react';
import { Checkbox, ListItem } from '@/components/ui';

export interface MethodologyCheckboxItemProps {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  disabledMessage?: string;
  onCheckedChange: (checked: boolean) => void;
}

export const MethodologyCheckboxItem: FC<MethodologyCheckboxItemProps> = ({
  label,
  description,
  checked,
  disabled = false,
  disabledMessage,
  onCheckedChange,
}) => {
  const displayText = disabled && disabledMessage ? disabledMessage : description;

  return (
    <ListItem
      disableHoverEffect
      primary={label}
      secondary={displayText}
      endIcon={<Checkbox checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />}
      disabled={disabled}
      size='2xsmall'
    />
  );
};
