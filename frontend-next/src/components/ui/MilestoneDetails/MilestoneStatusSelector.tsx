'use client';

import { IconChevronDown } from '@tabler/icons-react';
import React from 'react';
import {
  Button,
  StatusChip,
  StatusSelector,
  type StatusSelectorTriggerProps,
} from '@/components/ui';
import type { CustomStatus } from '@/types/AppData';

interface MilestoneStatusSelectorProps {
  customStatuses: CustomStatus[];
  selectedStatus: string;
  isStatusChanged: boolean;
  isUpdatingStatus: boolean;
  onStatusChange: (status: string) => void;
  onUpdateStatus: () => Promise<void>;
}

export const MilestoneStatusSelector: React.FC<MilestoneStatusSelectorProps> = ({
  customStatuses,
  selectedStatus,
  isStatusChanged,
  isUpdatingStatus,
  onStatusChange,
  onUpdateStatus,
}) => {
  // Custom trigger: Button with StatusChip inside
  const customTrigger = ({
    selectedStatus: selectedStatusObj,
    isOpen: _isOpen,
    disabled,
  }: StatusSelectorTriggerProps) => {
    void _isOpen;
    const statusValue =
      selectedStatusObj?.agent_label || selectedStatusObj?.name || selectedStatus || '';

    return (
      <Button
        variant='ghost'
        size='small'
        onClick={(e) => e.stopPropagation()}
        disabled={disabled}
        fullWidth={false}
        style={{
          display: 'inline-flex',
          width: 'auto',
          flexGrow: 0,
        }}
      >
        <StatusChip
          entityType='project'
          status={statusValue}
          endIcon={<IconChevronDown size={14} />}
          size='small'
        />
      </Button>
    );
  };

  return (
    <StatusSelector
      customStatuses={customStatuses}
      selectedStatus={selectedStatus}
      onStatusChange={onStatusChange}
      size='small'
      disabled={false}
      trigger={customTrigger}
      showSaveButton={isStatusChanged}
      isStatusChanged={isStatusChanged}
      isUpdating={isUpdatingStatus}
      onSave={onUpdateStatus}
      entityType='project'
    />
  );
};
