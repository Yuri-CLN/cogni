import { setCookie } from '@/lib/cookies';
import { startAppListening } from '@/store/listeners';
import { setCurrentOrganization } from '@/store/slices/organizationsSlice';

const CURRENT_ORG_COOKIE_NAME = 'current_org_uuid';
const CURRENT_ORG_COOKIE_TTL_MINUTES = 60 * 24;

export function setupAppListeners() {
  startAppListening({
    actionCreator: setCurrentOrganization,
    effect: (_action, listenerApi) => {
      const org = listenerApi.getState().organizations.currentOrganization;
      if (!org) return;
      setCookie(CURRENT_ORG_COOKIE_NAME, org.uuid, CURRENT_ORG_COOKIE_TTL_MINUTES);
    },
  });
}
