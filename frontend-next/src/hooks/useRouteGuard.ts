import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { hasRouteAccess } from '@/permissions/routeAccess';
import { useAppSelector } from '@/store/hooks';
import { selectPermissions } from '@/store/selectors/userSelectors';

export function useRouteGuard(route: string) {
  const router = useRouter();
  const permissions = useAppSelector(selectPermissions);

  useEffect(() => {
    if (!permissions) return;
    const allowed = hasRouteAccess(permissions, route);

    if (!allowed) {
      router.replace('/');
    }
  }, [permissions, route, router]);
}
