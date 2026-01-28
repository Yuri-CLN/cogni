'use client';

import clsx from 'clsx';
import { IconCheck, IconChevronDown } from '@tabler/icons-react';
import { useThemeContext } from '@radix-ui/themes';
import React, { useMemo, useState } from 'react';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Flex,
  Grid,
  Label,
  ListItem,
  Select,
  SelectContent,
  SelectItem,
  type SelectOption,
  SelectRoot,
  SelectTrigger,
  StatusChip,
} from '@/components/ui';
import type { EntityType } from '@/components/ui/StatusChip/config';
import {
  getStatusConfig,
  getStatusIconColorVar,
  getStatusIconNode,
} from '@/components/ui/StatusChip/config';
import type { CustomStatus } from '@/types/AppData';

export interface StatusSelectorTriggerProps {
  selectedStatus: CustomStatus | undefined;
  isOpen: boolean;
  disabled: boolean;
}

export interface StatusSelectorProps {
  customStatuses: CustomStatus[];
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  size?: 'small' | 'medium';
  disabled?: boolean;
  placeholder?: string;
  showSaveButton?: boolean;
  isStatusChanged?: boolean;
  isUpdating?: boolean;
  onSave?: () => void | Promise<void>;
  filterStatuses?: (status: CustomStatus) => boolean;
  className?: string;
  trigger?: (props: StatusSelectorTriggerProps) => React.ReactNode;
  entityType?: EntityType;
  iconColorDropdown?: boolean;
  iconColorTrigger?: boolean;
  showChips?: boolean;
  mode?: 'select' | 'dropdown';
  label?: string | React.ReactNode;
}

export const StatusSelector: React.FC<StatusSelectorProps> = ({
  customStatuses,
  selectedStatus,
  onStatusChange,
  size = 'medium',
  disabled = false,
  placeholder = 'Select status',
  showSaveButton = false,
  isStatusChanged = false,
  isUpdating = false,
  onSave,
  filterStatuses,
  className,
  trigger,
  entityType = 'project',
  iconColorDropdown = true,
  iconColorTrigger = true,
  showChips = false,
  mode = 'dropdown',
  label = 'Status',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useThemeContext();
  const accentColor = theme?.accentColor || 'blue';
  const selectedStatusObj = customStatuses.find(
    (s) => s.agent_label === selectedStatus || s.name === selectedStatus || s.value === selectedStatus,
  );

  const filteredStatuses = filterStatuses ? customStatuses.filter(filterStatuses) : customStatuses;

  // Convert CustomStatus[] to SelectOption[]
  const selectOptions: SelectOption[] = useMemo(() => {
    return filteredStatuses.map((status) => {
      const statusName = status.agent_label || status.name || 'Unknown';
      // Use value from CustomStatus if available, otherwise use statusName
      // This ensures API receives the correct format (e.g., "study completed" vs "study_completed")
      const optionValue = status.value !== undefined ? status.value : statusName;
      return {
        value: optionValue,
        label: statusName,
        startIcon: getStatusIconNode(statusName, entityType),
      };
    });
  }, [filteredStatuses, entityType]);

  // Get startIcon for trigger (colored icon)
  const triggerStartIcon = useMemo(() => {
    if (!selectedStatusObj) return undefined;
    const statusName = selectedStatusObj.agent_label || selectedStatusObj.name || '';
    const icon = getStatusIconNode(statusName, entityType);

    if (!icon) return undefined;

    // Apply color if iconColorTrigger === true
    if (iconColorTrigger) {
      return (
        <span
          style={{
            color: getStatusIconColorVar(statusName, entityType, accentColor, 11),
            display: 'inline-flex',
          }}
        >
          {icon}
        </span>
      );
    }

    return icon;
  }, [selectedStatusObj, entityType, iconColorTrigger, accentColor]);

  // Render status item (ListItem) - shared logic for both modes
  const renderStatusItem = useMemo(() => {
    return (option: SelectOption, isSelected: boolean) => {
      // Keep config lookup for label normalization / future extensions
      const statusConfig = getStatusConfig(option.label, entityType);
      void statusConfig;

      return (
        <ListItem
          disableHoverEffect={mode === 'select'}
          align='center'
          selected={isSelected}
          style={{ width: '100%' }}
          startIcon={
            option.startIcon && (
              <span
                style={{
                  color: iconColorDropdown
                    ? getStatusIconColorVar(option.label, entityType, accentColor, 11)
                    : undefined,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {option.startIcon}
              </span>
            )
          }
          primary={option.label}
          endIcon={
            showChips && <StatusChip entityType={entityType} status={option.label} size='xsmall' />
          }
        />
      );
    };
  }, [entityType, iconColorDropdown, showChips, accentColor, mode]);

  // Render save button - shared logic for both modes
  const renderSaveButton = useMemo(() => {
    if (!showSaveButton || !isStatusChanged) return null;

    return (
      <Button
        onClick={() => {
          if (onSave) {
            void onSave();
          }
        }}
        size={size}
        disabled={isUpdating}
        variant='contained'
        color='success'
        isIconOnly
        ml='2'
        loading={isUpdating}
        title={isUpdating ? 'Updating...' : 'Update status'}
      >
        <IconCheck />
      </Button>
    );
  }, [showSaveButton, isStatusChanged, isUpdating, onSave, size]);

  // Render default trigger - shared logic for both modes
  const renderDefaultTrigger = useMemo(() => {
    return () => {
      if (!selectedStatusObj) {
        return (
          <Button
            variant='text'
            fullWidth
            size={size}
            endIcon={<IconChevronDown />}
            disabled={disabled}
            style={{
              pointerEvents: disabled ? 'none' : 'auto',
              opacity: disabled ? 0.7 : 1,
            }}
            className='change-status--trigger'
          >
            {placeholder}
          </Button>
        );
      }

      const statusName = selectedStatusObj.agent_label || selectedStatusObj.name || 'Unknown';
      const iconElement = (() => {
        const icon = getStatusIconNode(statusName, entityType);
        if (!icon) return undefined;
        if (!iconColorTrigger) return icon;
        return (
          <span style={{ color: getStatusIconColorVar(statusName, entityType, accentColor, 11) }}>
            {icon}
          </span>
        );
      })();

      return (
        <Button
          fullWidth
          variant='contained'
          color='default'
          size={size}
          startIcon={iconElement}
          endIcon={!disabled && <IconChevronDown />}
          style={{
            cursor: disabled ? 'default' : 'pointer',
            pointerEvents: disabled ? 'none' : 'auto',
            opacity: disabled ? 0.7 : 1,
          }}
          className={clsx('change-status--trigger', selectedStatusObj.value?.trim())}
        >
          {statusName}
        </Button>
      );
    };
  }, [selectedStatusObj, size, disabled, placeholder, entityType, iconColorTrigger, accentColor]);

  // Map size from StatusSelector to Select
  const selectSize = size === 'small' ? 'small' : 'medium';
  const mappedSize = size === 'small' ? '2' : '2';

  // Determine which trigger to use
  const triggerElement = trigger
    ? trigger({ selectedStatus: selectedStatusObj, isOpen, disabled })
    : renderDefaultTrigger();

  // Render DropdownMenu mode
  if (mode === 'dropdown') {
    return (
      <Grid
        align='center'
        className={clsx(className)}
        style={{ width: '100%', gridTemplateColumns: '1fr auto' }}
      >
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
          <DropdownMenuTrigger>{triggerElement}</DropdownMenuTrigger>
          <DropdownMenuContent style={{ minWidth: '200px' }} variant='soft'>
            {selectOptions.map((option) => {
              // Check if selectedStatus matches this option
              // Compare by value, and also check if selectedStatus matches any of the status fields
              const isSelected = 
                selectedStatus === option.value ||
                filteredStatuses.some(
                  (s) => 
                    (s.value === selectedStatus || s.name === selectedStatus || s.agent_label === selectedStatus) &&
                    (s.value === option.value || s.name === option.value || s.agent_label === option.value)
                );
              return (
                <DropdownMenuItem
                  key={option.value}
                  onSelect={() => {
                    onStatusChange(option.value);
                    setIsOpen(false);
                  }}
                  asChild
                >
                  {renderStatusItem(option, isSelected)}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
        {renderSaveButton}
      </Grid>
    );
  }

  // Render Select mode
  // If custom trigger is provided, use SelectRoot directly
  if (trigger) {
    return (
      <Flex direction='column' gap='2' className={clsx(className)} style={{ width: '100%' }}>
        {label && <Label>{label}</Label>}
        <Grid align='center' style={{ width: '100%', gridTemplateColumns: '1fr auto' }}>
          <SelectRoot
            value={selectedStatus}
            onValueChange={onStatusChange}
            disabled={disabled}
            size={mappedSize}
          >
            <SelectTrigger style={{ width: '100%' }}>{triggerElement}</SelectTrigger>
            <SelectContent variant='soft' style={{ minWidth: '200px' }}>
              {selectOptions.map((option) => {
                // Check if selectedStatus matches this option (by value, name, or agent_label)
                const isSelected = 
                  selectedStatus === option.value ||
                  filteredStatuses.some(
                    (s) => (s.value === selectedStatus || s.name === selectedStatus || s.agent_label === selectedStatus) &&
                           (s.value === option.value || s.name === option.value || s.agent_label === option.value)
                  );
                return (
                  <SelectItem key={option.value} value={option.value} asChild>
                    {renderStatusItem(option, isSelected)}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </SelectRoot>
          {renderSaveButton}
        </Grid>
      </Flex>
    );
  }

  // Default: use Select component with startIcon
  // Select component already supports label prop, so we can pass it directly
  return (
    <Grid
      align='center'
      className={clsx(className)}
      style={{ width: '100%', gridTemplateColumns: '1fr auto' }}
    >
      <Select
        label={typeof label === 'string' ? label : undefined}
        options={selectOptions}
        value={
          // Find the option value that matches selectedStatus
          // First try direct match, then try matching by status fields
          selectOptions.find((opt) => opt.value === selectedStatus)?.value ||
          selectOptions.find((opt) =>
            filteredStatuses.some(
              (s) =>
                (s.value === selectedStatus || s.name === selectedStatus || s.agent_label === selectedStatus) &&
                (s.value === opt.value || s.name === opt.value || s.agent_label === opt.value)
            )
          )?.value ||
          selectedStatus
        }
        onValueChange={onStatusChange}
        size={selectSize}
        disabled={disabled}
        placeholder={placeholder}
        renderItem={renderStatusItem}
        startIcon={triggerStartIcon}
      />
      {renderSaveButton}
    </Grid>
  );
};
