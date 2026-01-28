'use client';

import clsx from 'clsx';
import React from 'react';
import { Checkbox, ListItem } from '@/components/ui';

export interface CheckListItemProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  startIcon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export const CheckListItem: React.FC<CheckListItemProps> = ({
  checked,
  onCheckedChange,
  primary,
  secondary,
  startIcon,
  disabled = false,
  className,
}) => {
  return (
    <ListItem
      className={clsx('create-assignment-modal__check-item', className)}
      startIcon={startIcon}
      primary={primary}
      secondary={secondary}
      disableHoverEffect={false}
      disabled={disabled}
      primaryProps={{ size: '2xsmall' }}
      secondaryProps={{ size: '3xsmall', color: 'textSecondary' }}
      onClick={() => {
        if (disabled) return;
        onCheckedChange(!checked);
      }}
      endIcon={
        <span
          onPointerDown={(e) => {
            // Prevent ListItem onClick from firing when interacting with checkbox.
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <Checkbox
            checked={checked}
            disabled={disabled}
            onCheckedChange={(next) => onCheckedChange(Boolean(next))}
          />
        </span>
      }
    />
  );
};
