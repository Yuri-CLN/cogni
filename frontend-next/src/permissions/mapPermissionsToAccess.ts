import type { AccessKey } from './accessKeys';
import { ACCESS_DEFINITION } from './accessMap';
import type { PermissionsByModule } from './permissionTypes';

export type AccessEntry = {
  canRead: boolean;
  canManage: boolean;
};

export type AccessMap = Record<AccessKey, AccessEntry>;

export function mapPermissionsToAccess(
  permissions: PermissionsByModule | null | undefined,
): AccessMap {
  const access = {} as AccessMap;

  (Object.keys(ACCESS_DEFINITION) as AccessKey[]).forEach((key) => {
    const { module, code } = ACCESS_DEFINITION[key];

    const perms = permissions?.[module] ?? [];
    const relevant = perms.filter((p) => p.code === code);

    const canManage = relevant.some((p) => p.mode === 'manage');
    const canRead = canManage || relevant.some((p) => p.mode === 'read');

    access[key] = { canRead, canManage };
  });

  return access;
}
