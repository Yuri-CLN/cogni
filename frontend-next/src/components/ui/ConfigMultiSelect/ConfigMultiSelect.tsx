'use client';

import { IconX } from '@tabler/icons-react';
import { forwardRef, useMemo } from 'react';
import type { MultiSelectProps } from '@/components/ui';
import { Button, Checkbox, Flex, MultiSelect, StatusChip } from '@/components/ui';
import type { SelectConfigType } from '@/config/selectConfigs';
import {
  getEntityType,
  getSelectOptionByValue,
  getSelectOptions,
  getStatusChipConfig,
} from '@/utils/selectConfigUtils';
import type { EntityType } from '@/components/ui/StatusChip/config';

export interface ConfigMultiSelectProps extends Omit<MultiSelectProps, 'options'> {
  /** Configuration type identifier */
  configType: SelectConfigType;
  /** Show status chips in dropdown items (default: false) */
  showChips?: boolean;
  /** Apply badge color to icons in dropdown (default: true) */
  iconColor?: boolean;
}

/**
 * ConfigMultiSelect - MultiSelect component that automatically uses configuration from selectConfigs
 *
 * Automatically renders options with checkboxes, icons (colored as badges), labels, and optional status chips.
 * Badges for selected values also use icons from configuration.
 *
 * @example
 * ```tsx
 * <ConfigMultiSelect
 *   configType="hcRoles"
 *   value={selectedRoles}
 *   onValueChange={setSelectedRoles}
 *   label="Select Roles"
 *   showChips={true}
 * />
 * ```
 */
export const ConfigMultiSelect = forwardRef<HTMLButtonElement, ConfigMultiSelectProps>(
  (
    {
      configType,
      showChips = false,
      iconColor = true,
      renderItem,
      renderBadge,
      ...multiSelectProps
    },
    ref,
  ) => {
    // Get options from configuration
    const options = useMemo(() => getSelectOptions(configType), [configType]);

    // Custom renderItem for dropdown that shows checkbox, icon, label, and optional chip
    const configRenderItem = useMemo(() => {
      if (renderItem) {
        return renderItem;
      }

      return (option: (typeof options)[0], isSelected: boolean) => {
        const itemConfig = getSelectOptionByValue(option.value, configType);
        const statusChipConfig = itemConfig?.statusChip;
        const chipColor = statusChipConfig?.color;
        const entityType = (statusChipConfig?.entityType ||
          getEntityType(configType)) as EntityType;

        return (
          <Flex align='center' gap='2' style={{ width: '100%' }}>
            <Checkbox
              checked={isSelected}
              size='small'
              color='primary'
              variant='classic'
              onCheckedChange={() => {}}
              style={{ pointerEvents: 'none', flexShrink: 0 }}
            />
            {itemConfig?.startIcon && (
              <span
                className='list-item__icon list-item__icon--start'
                style={{
                  color: iconColor && chipColor ? `var(--${chipColor}-11)` : undefined,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {itemConfig.startIcon()}
              </span>
            )}
            <div className='list-item__content' style={{ flex: 1 }}>
              <div className='list-item__primary'>{option.label}</div>
              {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
            </div>
            {showChips && itemConfig?.statusChip && (
              <Flex flexShrink='0' ml='auto'>
                <StatusChip
                  entityType={entityType}
                  status={option.value}
                  color={statusChipConfig?.color}
                  variant={statusChipConfig?.variant}
                  startIcon={statusChipConfig?.icon?.()}
                  label={statusChipConfig?.label || option.label}
                  size='xsmall'
                />
              </Flex>
            )}
          </Flex>
        );
      };
    }, [configType, showChips, iconColor, renderItem, options]);

    // Custom renderBadge for selected values that shows icon from config
    const configRenderBadge = useMemo(() => {
      if (renderBadge) {
        return renderBadge;
      }

      return (option: (typeof options)[0], onRemove: () => void) => {
        const itemConfig = getSelectOptionByValue(option.value, configType);
        const statusChipConfig = getStatusChipConfig(option.value, configType);
        const entityType = getEntityType(configType) as EntityType;

        if (statusChipConfig) {
          return (
            <StatusChip
              entityType={entityType}
              status={option.value}
              color={statusChipConfig.color}
              variant={statusChipConfig.variant}
              startIcon={statusChipConfig.icon?.()}
              label={statusChipConfig.label || option.label}
              size='small'
              endIcon={
                !multiSelectProps.disabled && (
                  <Button
                    type='button'
                    isIconOnly
                    size='xsmall'
                    variant='ghost'
                    onClick={onRemove}
                    aria-label={`Remove ${option.label}`}
                  >
                    <IconX />
                  </Button>
                )
              }
            />
          );
        }

        // Fallback to default badge if no status chip config
        return (
          <StatusChip
            status={option.value}
            startIcon={itemConfig?.startIcon?.()}
            label={option.label}
            size='small'
            endIcon={
              !multiSelectProps.disabled && (
                <Button
                  type='button'
                  isIconOnly
                  size='xsmall'
                  variant='ghost'
                  onClick={onRemove}
                  aria-label={`Remove ${option.label}`}
                >
                  <IconX />
                </Button>
              )
            }
          />
        );
      };
    }, [configType, renderBadge, options]);

    return (
      <MultiSelect
        ref={ref}
        {...multiSelectProps}
        options={options}
        renderItem={configRenderItem}
        renderBadge={configRenderBadge}
      />
    );
  },
);

ConfigMultiSelect.displayName = 'ConfigMultiSelect';
