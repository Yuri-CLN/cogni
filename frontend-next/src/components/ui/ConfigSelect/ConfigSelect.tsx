'use client';

import { forwardRef, useMemo } from 'react';
import type { SelectOption, SelectProps } from '@/components/ui';
import { Flex, Select, StatusChip } from '@/components/ui';
import type { EntityType } from '@/components/ui/StatusChip/config';
import type { SelectConfigType } from '@/config/selectConfigs';
import { getSelectOptionByValue, getSelectOptions } from '@/utils/selectConfigUtils';

export interface ConfigSelectProps extends Omit<SelectProps, 'options'> {
  /** Configuration type identifier (optional if options are provided) */
  configType?: SelectConfigType;
  /** Dynamic options (overrides configType if provided) */
  options?: SelectOption[];
  /** Entity type for StatusChip mapping (used when options are provided) */
  entityType?: EntityType;
}

/**
 * ConfigSelect - Select component that automatically uses configuration from selectConfigs
 *
 * Automatically renders options with icons and labels from configuration.
 * Supports all Select component props except 'options' (which is derived from configType).
 *
 * @example
 * ```tsx
 * <ConfigSelect
 *   configType="hcRoles"
 *   value={selectedRole}
 *   onValueChange={setSelectedRole}
 *   label="Select Role"
 * />
 * ```
 */
export const ConfigSelect = forwardRef<HTMLButtonElement, ConfigSelectProps>(
  (
    { configType, options: providedOptions, entityType, renderItem, value, ...selectProps },
    ref,
  ) => {
    // Get options: use provided options if available, otherwise use config
    const options = useMemo(() => {
      if (providedOptions) {
        return providedOptions;
      }
      if (configType) {
        return getSelectOptions(configType);
      }
      return [];
    }, [providedOptions, configType]);

    // Get selected option config for trigger icon/chip
    const selectedOptionConfig = useMemo(() => {
      if (!value) return null;
      if (configType) {
        return getSelectOptionByValue(value, configType);
      }
      return options.find((opt) => opt.value === value) || null;
    }, [value, configType, options]);

    // Custom renderItem that uses configuration for icons or StatusChip
    const configRenderItem = useMemo(() => {
      if (renderItem) {
        return renderItem;
      }

      // If entityType is provided, use StatusChip for dynamic options
      if (entityType && providedOptions) {
        return (option: (typeof options)[0], _isSelected: boolean) => {
          // Handle empty option (e.g., "No status change")
          if (option.value === 'none' || option.value === '') {
            return (
              <div className='list-item__content'>
                <div className='list-item__primary'>{option.label}</div>
              </div>
            );
          }

          return (
            <Flex align='center' gap='2' style={{ width: '100%' }}>
              {option.startIcon && (
                <span className='list-item__icon list-item__icon--start'>{option.startIcon}</span>
              )}
              <div className='list-item__content' style={{ flex: 1 }}>
                <div className='list-item__primary'>
                  <StatusChip entityType={entityType} status={option.label} size='small' />
                </div>
                {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
              </div>
            </Flex>
          );
        };
      }

      // Default renderItem that shows icon from config (for static configs)
      return (option: (typeof options)[0], _isSelected: boolean) => {
        if (!configType) {
          // Fallback for options without configType
          return (
            <>
              {option.startIcon && (
                <span className='list-item__icon list-item__icon--start'>{option.startIcon}</span>
              )}
              <div className='list-item__content'>
                <div className='list-item__primary'>{option.label}</div>
                {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
              </div>
              {option.endIcon && (
                <span className='list-item__icon list-item__icon--end'>{option.endIcon}</span>
              )}
            </>
          );
        }

        const itemConfig = getSelectOptionByValue(option.value, configType);

        return (
          <>
            {itemConfig?.startIcon && (
              <span className='list-item__icon list-item__icon--start'>
                {itemConfig.startIcon()}
              </span>
            )}
            <div className='list-item__content'>
              <div className='list-item__primary'>{option.label}</div>
              {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
            </div>
            {option.endIcon && (
              <span className='list-item__icon list-item__icon--end'>{option.endIcon}</span>
            )}
          </>
        );
      };
    }, [configType, renderItem, options, entityType, providedOptions]);

    // Get startIcon for trigger: only icon, not StatusChip (text is shown by Select)
    const triggerStartIcon = useMemo(() => {
      if (!selectedOptionConfig) return undefined;

      // Don't show icon for empty option
      if (selectedOptionConfig.value === 'none' || selectedOptionConfig.value === '') {
        return undefined;
      }

      // Use icon from config (for static configs)
      if (configType) {
        const itemConfig = getSelectOptionByValue(selectedOptionConfig.value, configType);
        return itemConfig?.startIcon?.();
      }

      // Use icon from option (for dynamic options)
      return typeof selectedOptionConfig.startIcon === 'function'
        ? selectedOptionConfig.startIcon()
        : selectedOptionConfig.startIcon;
    }, [selectedOptionConfig, configType]);

    return (
      <Select
        ref={ref}
        {...selectProps}
        value={value}
        options={options}
        renderItem={configRenderItem}
        startIcon={triggerStartIcon}
      />
    );
  },
);

ConfigSelect.displayName = 'ConfigSelect';
