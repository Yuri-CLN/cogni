'use client';

import {
  IconBriefcase,
  IconCrown,
  IconLanguage,
  IconShield,
  IconUser,
  IconUserCheck,
  IconUsers,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import type { BadgeColor, BadgeVariant } from '@/components/ui';
import type { EntityType } from '@/components/ui/StatusChip/config';

/**
 * Type for select configuration identifiers
 */
export type SelectConfigType = 'hcRoles' | 'organizationRole';

/**
 * Configuration for a single select option item
 */
export interface SelectItemConfig {
  /** Value used in select and for matching */
  value: string;
  /** Display label for select option */
  label: string;
  /** Optional custom label for select dropdown (if not specified, uses statusChip.label or label) */
  selectLabel?: string;
  /** Optional icon component for select option (function that returns ReactNode) */
  startIcon?: () => ReactNode;
  /** Optional secondary text for select option */
  secondary?: string;
  /** Optional disabled state */
  disabled?: boolean;
  /** StatusChip mapping configuration */
  statusChip?: {
    /** Entity type for StatusChip (defaults to config entityType) */
    entityType?: EntityType;
    /** Badge color */
    color?: BadgeColor;
    /** Badge variant */
    variant?: BadgeVariant;
    /** Icon component for StatusChip (function that returns ReactNode) */
    icon?: () => ReactNode;
    /** Display label for StatusChip (defaults to item label) */
    label?: string;
  };
}

/**
 * Complete configuration for a select type
 */
export interface SelectConfig {
  /** Configuration type identifier */
  type: SelectConfigType;
  /** Default entity type for StatusChip mapping */
  entityType?: EntityType;
  /** Array of select option configurations */
  items: SelectItemConfig[];
  /** Custom normalization function for values (optional) */
  normalize?: (value: string) => string;
}

/**
 * Registry of all select configurations
 */
export const selectConfigs: Record<SelectConfigType, SelectConfig> = {
  /**
   * HC Roles configuration
   * Roles from HC (Human Capital) system
   */
  hcRoles: {
    type: 'hcRoles',
    items: [
      {
        value: 'user_translator',
        label: 'Translator',
        startIcon: () => <IconLanguage />,
        statusChip: {
          color: 'blue',
          variant: 'surface',
          icon: () => <IconLanguage />,
          label: 'Translator',
        },
      },
      {
        value: 'user_vendor',
        label: 'Vendor',
        startIcon: () => <IconShield />,
        statusChip: {
          color: 'green',
          variant: 'surface',
          icon: () => <IconShield />,
          label: 'Vendor',
        },
      },
      {
        value: 'user_customer',
        label: 'Customer',
        startIcon: () => <IconUserCheck />,
        statusChip: {
          color: 'orange',
          variant: 'surface',
          icon: () => <IconUserCheck />,
          label: 'Customer',
        },
      },
      {
        value: 'user_manager',
        label: 'Manager',
        startIcon: () => <IconCrown />,
        statusChip: {
          color: 'blue',
          variant: 'surface',
          icon: () => <IconCrown />,
          label: 'Manager',
        },
      },
      {
        value: 'user_other_worker',
        label: 'Worker',
        startIcon: () => <IconBriefcase />,
        statusChip: {
          color: 'gray',
          variant: 'surface',
          icon: () => <IconBriefcase />,
          label: 'Worker',
        },
      },
    ],
  },

  /**
   * Organization Role configuration
   * Roles within an organization (Athena roles)
   */
  organizationRole: {
    type: 'organizationRole',
    entityType: 'user',
    items: [
      {
        value: 'Translator',
        label: 'Translator',
        startIcon: () => <IconLanguage />,
        statusChip: {
          entityType: 'user',
          color: 'feature',
          variant: 'surface',
          icon: () => <IconLanguage />,
          label: 'Translator',
        },
      },
      {
        value: 'Project Manager',
        label: 'Project Manager',
        startIcon: () => <IconUsers />,
        statusChip: {
          entityType: 'user',
          color: 'teal',
          variant: 'surface',
          icon: () => <IconUsers />,
          label: 'Project Manager',
        },
      },
      {
        value: 'Client',
        label: 'Client',
        startIcon: () => <IconUser />,
        statusChip: {
          entityType: 'user',
          color: 'green',
          variant: 'surface',
          icon: () => <IconUser />,
          label: 'Client',
        },
      },
      {
        value: 'Account Manager',
        label: 'Account Manager',
        startIcon: () => <IconUser />,
        statusChip: {
          entityType: 'user',
          color: 'orange',
          variant: 'surface',
          icon: () => <IconUser />,
          label: 'Account Manager',
        },
      },
    ],
  },
};

/**
 * Get select configuration by type
 */
export function getSelectConfig(type: SelectConfigType): SelectConfig {
  return selectConfigs[type];
}

/**
 * Get all available select configuration types
 */
export function getSelectConfigTypes(): SelectConfigType[] {
  return Object.keys(selectConfigs) as SelectConfigType[];
}



