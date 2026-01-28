import type { PermissionMode, PermissionsByModule } from './permissionTypes';
import { ROUTE_PERMISSION_RULES } from './routeConfig';
import type { menuItem } from '@/constants/mainMenu';

export function getRouteAccessMode(
  permissions: PermissionsByModule | null | undefined,
  route: string,
): PermissionMode | null {
  if (!permissions) return null;

  const rule = ROUTE_PERMISSION_RULES.find((r) => r.route === route);
  if (!rule) return 'manage';

  for (const module of rule.modules) {
    const modulePermissions = permissions[module] || [];

    const permission = modulePermissions.find((p) => String(p.code) === rule.code);

    if (permission && rule.allowedModes.includes(permission.mode)) {
      return permission.mode;
    }
  }

  return null;
}

export function hasRouteAccess(
  permissions: PermissionsByModule | null | undefined,
  route: string,
): boolean {
  return getRouteAccessMode(permissions, route) !== null;
}

export function filterMenuItemsByPermissions(
  menuItems: menuItem[],
  permissions: PermissionsByModule | null | undefined,
): menuItem[] {
  if (!permissions) return [];

  return menuItems.filter((item) => hasRouteAccess(permissions, item.path));
}
