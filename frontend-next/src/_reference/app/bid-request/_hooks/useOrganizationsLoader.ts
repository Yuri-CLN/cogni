'use client';

import { useEffect, useState } from 'react';
import { type ManagingOrganization, OrganizationsService } from '@/services/organizationsService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidState } from '@/store/selectors/bidSelectors';
import {
  selectCurrentOrganization,
  selectManagingOrganization,
} from '@/store/selectors/organizationsSelectors';
import { setClientOrganization, setManagingOrganization } from '@/store/slices/bidSlice';
import { setManagingOrganization as setOrganizationsManagingOrganization } from '@/store/slices/organizationsSlice';
import { useBidAccessMode } from "@/app/bid-request/_hooks/useBidAccessMode";

export function useOrganizationsLoader() {
  const [managingOrganizations, setManagingOrganizations] = useState<ManagingOrganization[]>([]);
  const [clientOrganizations, setClientOrganizations] = useState<ManagingOrganization[]>([]);
  const [loadingOrganizations, setLoadingOrganizations] = useState(false);

  const dispatch = useAppDispatch();
  const bidAccessMode = useBidAccessMode();

  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const orgStoreManagingOrg = useAppSelector(selectManagingOrganization);

  const bidState = useAppSelector(selectBidState);
  const managingOrganization = bidState.managingOrganization;
  const clientOrganization = bidState.clientOrganization;
  const bidId = bidState.bidId;

  useEffect(() => {
    const loadOrganizations = async () => {
      setLoadingOrganizations(true);
      try {
        if (bidAccessMode === 'pm') {
          // For project managers: load client organizations and set managing org from current org
          const clientOrgsResponse = await OrganizationsService.getOrganizationsByProfile([
            'org_client',
          ]);
          setClientOrganizations(clientOrgsResponse.organizations);

          // Set managing organization from current organization (sidebar selection) in create-mode.
          // In edit-mode we keep the value from the bid payload to avoid overwriting.
          if (!bidId && currentOrganization) {
            const managingOrg: ManagingOrganization = {
              id: currentOrganization.id,
              name: currentOrganization.name,
            };
            dispatch(setManagingOrganization(managingOrg));
            dispatch(setOrganizationsManagingOrganization(managingOrg));
          }

          // Preserve previously selected client organization; otherwise default to first available
          if (!clientOrganization && clientOrgsResponse.organizations.length === 1) {
            dispatch(setClientOrganization(clientOrgsResponse.organizations[0]));
          }
        } else {
          // For clients: load managing organizations
          // Priority: 1. managingOrganization from bidStore, 2. managingOrganization from organizationsStore, 3. API request

          // First, try to use managingOrganization from bidStore (e.g., from edit)
          if (managingOrganization) {
            console.log('📦 Using managingOrganization from bidStore:', managingOrganization);
            // Use organization from bidStore immediately and sync to organizationsStore
            dispatch(setOrganizationsManagingOrganization(managingOrganization));

            // Load full list for dropdown (needed anyway)
            const managingOrgs = await OrganizationsService.getManagingOrganizations();
            setManagingOrganizations(managingOrgs);
            console.log('📋 Loaded managing organizations list:', managingOrgs);

            // Verify the org exists in the list (compare as strings to handle number/string mismatch)
            const orgExists = managingOrgs.find(
              (org) => String(org.id) === String(managingOrganization.id),
            );
            if (orgExists) {
              console.log('✅ Organization found in list, keeping it');
            } else {
              console.warn(
                '⚠️ Organization from bidStore not found in list, trying organizationsStore',
              );
              // If org from bidStore doesn't exist in list, try to use from organizationsStore
              if (orgStoreManagingOrg) {
                const orgFromStoreExists = managingOrgs.find(
                  (org) => String(org.id) === String(orgStoreManagingOrg.id),
                );
                if (orgFromStoreExists) {
                  dispatch(setManagingOrganization(orgStoreManagingOrg));
                  console.log(
                    '✅ Using organization from organizationsStore:',
                    orgStoreManagingOrg,
                  );
                }
              }
            }
          } else if (orgStoreManagingOrg) {
            console.log(
              '📦 Using managingOrganization from organizationsStore:',
              orgStoreManagingOrg,
            );
            // If no managingOrganization in bidStore, but exists in organizationsStore, use it immediately
            dispatch(setManagingOrganization(orgStoreManagingOrg));

            // Load full list for dropdown
            const managingOrgs = await OrganizationsService.getManagingOrganizations();
            setManagingOrganizations(managingOrgs);
            console.log('📋 Loaded managing organizations list:', managingOrgs);

            // Verify the org exists in the list (compare as strings)
            const orgExists = managingOrgs.find(
              (org) => String(org.id) === String(orgStoreManagingOrg.id),
            );
            if (orgExists) {
              console.log('✅ Organization from store found in list');
            } else if (managingOrgs.length > 0) {
              console.warn('⚠️ Organization from store not found in list, setting default');
              // If org from store doesn't exist in list, set default
              const defaultOrgIds = ['23275512784157', '19525346957725'];
              let defaultOrg = managingOrgs.find((org) => defaultOrgIds.includes(String(org.id)));
              if (!defaultOrg) {
                defaultOrg = managingOrgs[0];
              }
              setManagingOrganization(defaultOrg);
              dispatch(setOrganizationsManagingOrganization(defaultOrg));
              console.log('✅ Set default organization:', defaultOrg);
            }
          } else {
            console.log('📦 No organization in stores, making API request');
            // No organization in either store, make API request
            const managingOrgs = await OrganizationsService.getManagingOrganizations();
            setManagingOrganizations(managingOrgs);
            console.log('📋 Loaded managing organizations list:', managingOrgs);

            if (managingOrgs.length > 0) {
              // Set default managing organization
              const defaultOrgIds = ['23275512784157', '19525346957725'];
              let defaultOrg = managingOrgs.find((org) => defaultOrgIds.includes(String(org.id)));
              if (!defaultOrg) {
                defaultOrg = managingOrgs[0];
              }
              dispatch(setManagingOrganization(defaultOrg));
              dispatch(setOrganizationsManagingOrganization(defaultOrg));
              console.log('✅ Set default organization:', defaultOrg);
            }
          }

          // Final check: ensure managingOrganization is set
          console.log('🔍 Final managingOrganization state:', managingOrganization);

          // Ensure client organization is set to current organization for client role
          if (bidAccessMode === 'client' && currentOrganization) {
            dispatch(
              setClientOrganization({ id: currentOrganization.id, name: currentOrganization.name }),
            );
          }
        }
      } catch (error) {
        console.error('Failed to load organizations:', error);
      } finally {
        setLoadingOrganizations(false);
      }
    };

    loadOrganizations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bidAccessMode, currentOrganization?.id, managingOrganization?.id, bidId]);

  // Debug: log managingOrganization changes
  useEffect(() => {
    console.log('🔄 managingOrganization changed:', managingOrganization);
    console.log('🔄 managingOrganizations list:', managingOrganizations);
    if (managingOrganization && managingOrganizations.length > 0) {
      const orgInList = managingOrganizations.find(
        (org) => String(org.id) === String(managingOrganization.id),
      );
      console.log('🔍 Organization in list?', orgInList ? 'YES' : 'NO');
    }
  }, [managingOrganization, managingOrganizations]);

  return {
    managingOrganizations,
    clientOrganizations,
    loadingOrganizations,
  };
}
