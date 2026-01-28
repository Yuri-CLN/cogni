import type { SelectOption } from '@/components/ui';
import type { StatusConfig } from '@/components/ui/StatusChip/config';
import { normalizeStatus } from '@/components/ui/StatusChip/config';
import type { SelectConfigType, SelectItemConfig } from '@/config/selectConfigs';
import { getSelectConfig } from '@/config/selectConfigs';

/**
 * Get select label for a value from configuration
 * Priority: selectLabel > statusChip.label > label
 */
export function getSelectLabel(value: string, configType: SelectConfigType): string {
  const item = getSelectOptionByValue(value, configType);
  if (!item) {
    return value;
  }

  // Priority: selectLabel > statusChip.label > label
  if (item.selectLabel) {
    return item.selectLabel;
  }
  if (item.statusChip?.label) {
    return item.statusChip.label;
  }
  return item.label;
}

/**
 * Get select options for a given configuration type
 * Converts SelectItemConfig[] to SelectOption[] format
 */
export function getSelectOptions(configType: SelectConfigType): SelectOption[] {
  const config = getSelectConfig(configType);
  return config.items.map((item) => ({
    value: item.value,
    label: getSelectLabel(item.value, configType),
    disabled: item.disabled,
    startIcon: item.startIcon ? item.startIcon() : undefined,
    secondary: item.secondary,
  }));
}

/**
 * Get select option by value from configuration
 */
export function getSelectOptionByValue(
  value: string,
  configType: SelectConfigType,
): SelectItemConfig | undefined {
  const config = getSelectConfig(configType);
  return config.items.find((item) => item.value === value);
}

/**
 * Normalize value according to configuration's normalization function or default normalization
 */
export function normalizeValue(value: string, configType: SelectConfigType): string {
  const config = getSelectConfig(configType);

  // Use custom normalization if provided
  if (config.normalize) {
    return config.normalize(value);
  }

  // Use default normalization (same as StatusChip)
  return normalizeStatus(value);
}

/**
 * Get StatusChip configuration for a value from select configuration
 * Returns StatusConfig that can be used with StatusChip component
 */
export function getStatusChipConfig(
  value: string,
  configType: SelectConfigType,
): StatusConfig | null {
  if (!value) {
    return null;
  }

  const config = getSelectConfig(configType);
  const normalizedValue = normalizeValue(value, configType);

  // Try to find exact match first
  let item = config.items.find((item) => item.value === value);

  // If not found, try normalized match
  if (!item) {
    item = config.items.find((item) => normalizeValue(item.value, configType) === normalizedValue);
  }

  if (!item || !item.statusChip) {
    return null;
  }

  const statusChipConfig = item.statusChip;

  return {
    color: statusChipConfig.color,
    variant: statusChipConfig.variant,
    icon: statusChipConfig.icon,
    label: statusChipConfig.label ?? item.label,
  };
}

/**
 * Get entity type for StatusChip from configuration
 */
export function getEntityType(configType: SelectConfigType): string | undefined {
  const config = getSelectConfig(configType);
  return config.entityType;
}

/**
 * Get normalized status value for StatusChip from select value
 * This is useful when you need to pass a normalized value to StatusChip
 */
export function getNormalizedStatusValue(value: string, configType: SelectConfigType): string {
  if (!value) {
    return '';
  }

  const normalizedValue = normalizeValue(value, configType);

  // Try to find matching item to get its normalized value
  const config = getSelectConfig(configType);
  const item = config.items.find((item) => {
    const itemNormalized = normalizeValue(item.value, configType);
    return itemNormalized === normalizedValue || item.value === value;
  });

  // Return normalized value of the item if found, otherwise return normalized input value
  return item ? normalizeValue(item.value, configType) : normalizedValue;
}

/**
 * Check if a value exists in the configuration
 */
export function isValidValue(value: string, configType: SelectConfigType): boolean {
  if (!value) {
    return false;
  }

  const config = getSelectConfig(configType);
  const normalizedValue = normalizeValue(value, configType);

  return config.items.some((item) => {
    const itemNormalized = normalizeValue(item.value, configType);
    return item.value === value || itemNormalized === normalizedValue;
  });
}

/**
 * Get all values from a configuration type
 */
export function getAllValues(configType: SelectConfigType): string[] {
  const config = getSelectConfig(configType);
  return config.items.map((item) => item.value);
}
