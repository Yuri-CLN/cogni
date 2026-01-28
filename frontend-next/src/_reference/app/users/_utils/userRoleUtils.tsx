import { IconBriefcase, IconCrown, IconShield, IconUser, IconUserCheck } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import type { BadgeColor, SelectOption } from '@/components/ui';

export type UserRole =
  | 'user_translator'
  | 'user_vendor'
  | 'user_customer'
  | 'user_manager'
  | 'user_other_worker';

export const ROLE_COLORS: Partial<Record<UserRole, BadgeColor>> & Record<string, BadgeColor> = {
  user_translator: 'blue',
  user_vendor: 'green',
  user_customer: 'orange',
  user_manager: 'blue',
  user_other_worker: 'gray',
};

export const ROLE_LABELS: Partial<Record<UserRole, string>> & Record<string, string> = {
  user_translator: 'Translator',
  user_vendor: 'Vendor',
  user_customer: 'Customer',
  user_manager: 'Manager',
  user_other_worker: 'Worker',
};

export function getRoleColor(role: string): BadgeColor {
  return ROLE_COLORS[role] || 'gray';
}

export function getRoleLabel(role: string): string {
  return ROLE_LABELS[role] || role;
}

export function getRoleIcon(role: string): ReactNode {
  const iconProps = { size: 12 };

  switch (role) {
    case 'user_translator':
      return <IconUser {...iconProps} />;
    case 'user_vendor':
      return <IconShield {...iconProps} />;
    case 'user_customer':
      return <IconUserCheck {...iconProps} />;
    case 'user_manager':
      return <IconCrown {...iconProps} />;
    case 'user_other_worker':
      return <IconBriefcase {...iconProps} />;
    default:
      return <IconUser {...iconProps} />;
  }
}

export const ROLE_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Roles' },
  { value: 'user_translator', label: 'Translator' },
  { value: 'user_vendor', label: 'Vendor' },
  { value: 'user_customer', label: 'Customer' },
  { value: 'user_manager', label: 'Manager' },
  { value: 'user_other_worker', label: 'Worker' },
];
