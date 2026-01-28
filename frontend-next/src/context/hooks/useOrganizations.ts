import { useCallback, useState } from 'react';
import { CACHE_DURATIONS, isCacheValid, logCacheAction } from '@/context/utils';
import { waitForAuthStable } from '@/lib/auth-barrier';
import * as localApi from '@/services/mock/api/localApi';
import { MOCK_ORGANIZATIONS } from '@/services/mock/data/organizations';
import type {
  ApiError,
  AppData,
  CreateOrganizationData,
  Organization,
  UpdateOrganizationData,
} from '@/types/AppData';

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  return '';
}

function getNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

interface UseOrganizationsOptions {
  data: AppData;
  setData: (data: AppData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

interface UseOrganizationsReturn {
  organizations: Organization[];
  currentOrganization: Organization | null;
  organizationsLoading: boolean;
  getOrganizations: () => Promise<Organization[]>;
  refreshOrganizations: () => Promise<void>;
  setCurrentOrganization: (organizationId: string | null) => Promise<void>;
  createOrganization: (orgData: CreateOrganizationData) => Promise<Organization>;
  updateOrganization: (id: string, updates: UpdateOrganizationData) => Promise<Organization>;
  deleteOrganization: (id: string) => Promise<void>;
}

type OrganizationsRequestState = {
  organizationsRequesting: boolean;
  activePromise: Promise<Organization[]> | null;
  callCount: number;
};

// Module-level global singleton - initialize immediately
const initGlobalOrganizationsState = () => {
  const globalScope = typeof window !== 'undefined' ? window : globalThis;
  const scope = globalScope as unknown as Record<string, unknown>;
  if (!scope.__organizationsRequestState) {
    scope.__organizationsRequestState = {
      organizationsRequesting: false,
      activePromise: null as Promise<Organization[]> | null,
      callCount: 0, // Track calls for debugging
    } satisfies OrganizationsRequestState;
    console.log('🏗️ Organizations: Initialized global state');
  }
  return scope.__organizationsRequestState as OrganizationsRequestState;
};

// Initialize immediately when module loads
const globalOrganizationsState = initGlobalOrganizationsState();

export const useOrganizations = ({
  data,
  setData,
  setLoading,
  setError,
}: UseOrganizationsOptions): UseOrganizationsReturn => {
  const [organizationsLoading, setOrganizationsLoading] = useState<boolean>(false);

  // Use the pre-initialized global state
  const globalRequestState = globalOrganizationsState;

  // Local ref for cleanup
  // const requestStateRef = useRef(globalRequestState);

  // Computed values from organizationsCache
  const currentOrganizationId = data.organizationsCache?.currentOrganizationId || null;
  const organizations = data.organizationsCache?.organizations || [];

  const currentOrganization = currentOrganizationId
    ? organizations.find((org) => org.id === currentOrganizationId) || null
    : null;

  const getOrganizations = useCallback(async (): Promise<Organization[]> => {
    // Track call count for debugging
    globalRequestState.callCount = (globalRequestState.callCount || 0) + 1;

    // Return existing promise if one is already active
    if (globalRequestState.activePromise) {
      logCacheAction('hit', 'organizations', 'returning active promise');
      return globalRequestState.activePromise;
    }

    // Check cache first - this is critical to do BEFORE the request flag
    const cachedOrganizations = data.organizationsCache;
    if (
      cachedOrganizations &&
      isCacheValid(cachedOrganizations.timestamp, CACHE_DURATIONS.ORGANIZATIONS)
    ) {
      logCacheAction('hit', 'organizations', `${cachedOrganizations.organizations.length} items`);
      return cachedOrganizations.organizations;
    }

    // Immediate synchronous deduplication check
    if (globalRequestState.organizationsRequesting || organizationsLoading) {
      logCacheAction('hit', 'organizations', 'already requesting');
      return data.organizationsCache?.organizations || [];
    }

    logCacheAction('miss', 'organizations', 'fetching from API');

    // Create and store the promise to prevent duplicate requests
    const organizationsPromise = (async (): Promise<Organization[]> => {
      try {
        globalRequestState.organizationsRequesting = true;
        setOrganizationsLoading(true);

        // MOCK CASE
        if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
          const env = process.env.NEXT_PUBLIC_ZENDESK_ENVIRONMENT || 'staging';
          const mockOrgs = MOCK_ORGANIZATIONS[env];

          const updatedData = {
            ...data,
            organizationsCache: {
              organizations: mockOrgs,
              currentOrganizationId: mockOrgs[0].id,
              timestamp: Date.now(),
            },
          };

          const { writeDataToStorage } = await import('@/services/mock/localStorage');
          writeDataToStorage(updatedData);
          setData(updatedData);

          logCacheAction('set', 'organizations', `${mockOrgs.length} items cached (MOCK)`);
          return mockOrgs;
        }

        const { API_ENDPOINTS } = await import('@/config/api');
        await waitForAuthStable();
        const response = await fetch(API_ENDPOINTS.ATHENA_ORGANIZATIONS + '?auth_fallback=true');

        if (!response.ok) {
          throw new Error(`Failed to fetch organizations: ${response.status}`);
        }

        const resultUnknown: unknown = await response.json();

        const normalizedOrgs: Organization[] = Array.isArray(resultUnknown)
          ? resultUnknown
              .map((org): Organization | null => {
                if (!isRecord(org)) return null;
                return {
                  id: getString(org.zendesk_id),
                  zendesk_id: Number(getString(org.zendesk_id)) || 0,
                  uuid: getString(org.uuid),
                  name: getString(org.name),
                  description: '',
                  createdAt: getString(org.created_at),
                  updatedAt: getString(org.updated_at),
                };
              })
              .filter((x): x is Organization => Boolean(x && x.id))
          : (() => {
              const rec = isRecord(resultUnknown) ? resultUnknown : null;
              const list = rec && Array.isArray(rec.organizations) ? rec.organizations : [];
              return list
                .map((org): Organization | null => {
                  if (!isRecord(org)) return null;
                  return {
                    id: getString(org.id),
                    name: getString(org.name),
                    uuid: getString(org.uuid),
                    zendesk_id: getNumber(org.zendesk_id) ?? (Number(getString(org.id)) || 0),
                    description: typeof org.description === 'string' ? org.description : '',
                    createdAt: getString(org.createdAt),
                    updatedAt: getString(org.updatedAt),
                  };
                })
                .filter((x): x is Organization => Boolean(x && x.id));
            })();

        if (normalizedOrgs.length > 0) {
          const existingOrgId = data.organizationsCache?.currentOrganizationId;
          const currentOrgId = existingOrgId || normalizedOrgs[0].id;

          const updatedData = {
            ...data,
            organizationsCache: {
              organizations: normalizedOrgs,
              currentOrganizationId: currentOrgId,
              timestamp: Date.now(),
            },
          };

          const { writeDataToStorage } = await import('@/services/mock/localStorage');
          writeDataToStorage(updatedData);
          setData(updatedData);

          logCacheAction('set', 'organizations', `${normalizedOrgs.length} items cached`);
          return normalizedOrgs;
        } else {
          logCacheAction('miss', 'organizations', 'API returned empty');
          return [];
        }
      } catch (error) {
        console.error('Error fetching organizations:', error);
        logCacheAction(
          'miss',
          'organizations',
          `error: ${error instanceof Error ? error.message : String(error)}`,
        );
        return [];
      } finally {
        globalRequestState.organizationsRequesting = false;
        globalRequestState.activePromise = null;
        setOrganizationsLoading(false);
      }
    })();

    // Store the promise and return it
    globalRequestState.activePromise = organizationsPromise;
    return organizationsPromise;
  }, [data, setData]); // Removed organizationsLoading from dependencies to prevent circular calls

  const refreshOrganizations = async (): Promise<void> => {
    try {
      setOrganizationsLoading(true);

      // Force refresh by removing cache but preserving currentOrganizationId
      const updatedData = {
        ...data,
        organizationsCache: undefined,
      };

      const { writeDataToStorage } = await import('@/services/mock/localStorage');
      writeDataToStorage(updatedData);
      setData(updatedData);

      logCacheAction('clear', 'organizations', 'forced refresh');

      // Fetch fresh data
      await getOrganizations();
    } catch (error) {
      console.error('Error refreshing organizations:', error);
    } finally {
      setOrganizationsLoading(false);
    }
  };

  const setCurrentOrganization = async (organizationId: string | null): Promise<void> => {
    try {
      setLoading(true);

      // Update the current organization ID in cache
      const updatedData = {
        ...data,
        organizationsCache: data.organizationsCache
          ? {
              ...data.organizationsCache,
              currentOrganizationId: organizationId,
            }
          : undefined,
      };

      const { writeDataToStorage } = await import('@/services/mock/localStorage');
      writeDataToStorage(updatedData);
      setData(updatedData);

      // Also call the legacy API for compatibility
      await localApi.setCurrentOrganization(organizationId);

      logCacheAction('set', 'current_organization', `changed to ${organizationId}`);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to set current organization');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createOrganization = async (orgData: CreateOrganizationData): Promise<Organization> => {
    try {
      setLoading(true);
      const response = await localApi.createOrganization(orgData);

      logCacheAction('clear', 'organizations', 'invalidated after create');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to create organization');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateOrganization = async (
    id: string,
    updates: UpdateOrganizationData,
  ): Promise<Organization> => {
    try {
      setLoading(true);
      const response = await localApi.updateOrganization(id, updates);

      logCacheAction('clear', 'organizations', 'invalidated after update');
      return response.data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to update organization');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteOrganization = async (id: string): Promise<void> => {
    try {
      setLoading(true);
      await localApi.deleteOrganization(id);

      logCacheAction('clear', 'organizations', 'invalidated after delete');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to delete organization');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    organizations,
    currentOrganization,
    organizationsLoading,
    getOrganizations,
    refreshOrganizations,
    setCurrentOrganization,
    createOrganization,
    updateOrganization,
    deleteOrganization,
  };
};
