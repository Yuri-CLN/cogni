'use client';

import React from 'react';
import type { SelectOption } from '@/components/ui';
import { ListItem } from '@/components/ui';

export function renderAssignmentSelectItem(option: SelectOption, isSelected: boolean) {
  void isSelected;
  if (option.disabled) {
    return <span>{option.label}</span>;
  }

  return (
    <ListItem
      disableHoverEffect
      primary={option.label}
      secondary={option.secondary}
      primaryProps={{ size: '2xsmall' }}
      secondaryProps={{ size: '3xsmall', color: 'textSecondary' }}
    />
  );
}
