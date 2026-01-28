import type { AccessKey } from '@/permissions/accessKeys';
import { useAppSelector } from '@/store/hooks';
import { selectAccess } from '@/store/selectors/userSelectors';

export function useAccess(key: AccessKey | AccessKey[]) {
  const access = useAppSelector(selectAccess);

  const keys = Array.isArray(key) ? key : [key];

  return keys.reduce(
    (acc, k) => {
      const a = access?.[k];
      return {
        canRead: acc.canRead || !!a?.canRead,
        canManage: acc.canManage || !!a?.canManage,
      };
    },
    { canRead: false, canManage: false },
  );
}
