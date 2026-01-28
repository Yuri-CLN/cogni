import { buildApiUrl } from '@/config/api';
import { waitForAuthStable } from '@/lib/auth-barrier';

export interface ManagingOrganization {
  id: string;
  name: string;
}

export interface ManagingOrganizationsResponse {
  organizations: ManagingOrganization[];
  total_count: number;
  profiles_filter: string[];
}

/**
 * Get authentication token from cookies
 */
function getToken(): string | null {
  try {
    if (typeof window !== 'undefined') {
      const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
      const token = match ? decodeURIComponent(match[1]) : null;
      return token;
    }
    return null;
  } catch (error) {
    console.error('Error retrieving authentication token:', error);
    return null;
  }
}

export class OrganizationsService {
  /**
   * Fetch organizations by profile types
   */
  static async getOrganizationsByProfile(
    profiles: string[],
  ): Promise<ManagingOrganizationsResponse> {
    try {
      await waitForAuthStable();
      const profilesParam = profiles.join(',');
      const token = getToken();

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(
        buildApiUrl(
          `/hermes-api/v1/organizations/by-profile?profiles=${encodeURIComponent(profilesParam)}`,
        ),
        {
          method: 'GET',
          credentials: 'include',
          headers,
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch organizations by profile:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const result: ManagingOrganizationsResponse =
        (await response.json()) as ManagingOrganizationsResponse;
      return result;
    } catch (error) {
      console.error('Error fetching organizations by profile:', error);
      throw error;
    }
  }

  /**
   * Get managing organizations (those with org_managing profile)
   */
  static async getManagingOrganizations(): Promise<ManagingOrganization[]> {
    try {
      const response = await this.getOrganizationsByProfile(['org_managing']);
      return response.organizations;
    } catch (error) {
      console.error('Error fetching managing organizations:', error);
      return [];
    }
  }
}
