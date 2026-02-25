import {
  IconFolder,
  IconLayoutDashboard,
  IconLanguage,
  IconPlus,
  IconSettings,
} from '@tabler/icons-react';
import { type ElementType } from 'react';
import { ROUTE_LABELS } from './routeLabels';
import { ROUTES } from './routes';

export interface menuItem {
  label: string;
  path: string;
  icon: ElementType;
  order: number;
  hidden: boolean;
}

export const menuItems: menuItem[] = [
  {
    label: ROUTE_LABELS[ROUTES.HOME],
    path: ROUTES.HOME,
    icon: IconLayoutDashboard,
    order: 1,
    hidden: false,
  },
  {
    label: ROUTE_LABELS[ROUTES.CREATE_PROJECT],
    path: ROUTES.CREATE_PROJECT,
    icon: IconPlus,
    order: 2,
    hidden: true,
  },
  {
    label: ROUTE_LABELS[ROUTES.PROJECTS],
    path: ROUTES.PROJECTS,
    icon: IconFolder,
    order: 3,
    hidden: false,
  },
  {
    label: ROUTE_LABELS[ROUTES.TRANSLATE_NOW],
    path: ROUTES.TRANSLATE_NOW,
    icon: IconLanguage,
    order: 4,
    hidden: false,
  },
  {
    label: ROUTE_LABELS[ROUTES.SETTINGS],
    path: ROUTES.SETTINGS,
    icon: IconSettings,
    order: 5,
    hidden: false,
  },
];

export function buildMainMenu(): menuItem[] {
  return menuItems
    .filter((item) => !item.hidden)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}
