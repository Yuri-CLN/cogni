import { API_CONFIG, API_ENDPOINTS } from '@/config/api';
import type { AthenaUser, User } from '@/types/AppData';
import { waitForAuthStable } from '@/lib/auth-barrier';

function mapAthenaUserToUser(athena: AthenaUser): User {
  let parsedDetails: Record<string, unknown> = {};
  let parsedPermissions: Record<string, unknown> = {};

  if (athena.user_fields?.details) {
    try {
      parsedDetails =
        typeof athena.user_fields.details === 'string'
          ? (JSON.parse(athena.user_fields.details) as Record<string, unknown>)
          : athena.user_fields.details;
    } catch {
      parsedDetails = {};
    }
  }

  if (athena.user_fields?.permissions) {
    try {
      parsedPermissions =
        typeof athena.user_fields.permissions === 'string'
          ? (JSON.parse(athena.user_fields.permissions) as Record<string, unknown>)
          : athena.user_fields.permissions;
    } catch {
      parsedPermissions = {};
    }
  }

  return {
    ...athena,
    id: athena.uuid,
    photo_url: '',
    role: athena.account.role.name,
    roles: [athena.account.role.name],
    access_to_athena: athena.account.access.modules.pm,
    athena_first_login_at: athena.account.created_at,
    athena_last_login_at: athena.account.updated_at,
    languages: ['en'],
    user_fields: {
      ...athena.user_fields,
      details: parsedDetails,
      permissions: parsedPermissions,
    },
  };
}

export const getUserFn = async (organizationId: string): Promise<User> => {
  // Prevent user refetch while org switch is rotating cookies/session.
  await waitForAuthStable();

  const params = new URLSearchParams({
    auth_fallback: 'true',
    organization_uuid: organizationId,
  });
  // Remove /app/my-assignments from ATHENA_URL if present, since user endpoint is at root
  const baseUrl = API_CONFIG.ATHENA_URL.replace(/\/app\/my-assignments\/?$/, '');
  const url = `${baseUrl}${API_ENDPOINTS.ATHENA_USER}?${params.toString()}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch user');
  }

  const athenaUser = (await res.json()) as AthenaUser;
  return mapAthenaUserToUser(athenaUser);
};
