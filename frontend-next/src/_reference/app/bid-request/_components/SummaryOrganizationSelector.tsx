'use client';

import { IconBuilding } from '@tabler/icons-react';
import { Badge, Callout, Card, CardContent, CardHeader, Flex, Select, Text } from '@/components/ui';
import type { ManagingOrganization } from '@/services/organizationsService';
import { useBidAccessMode } from '@/app/bid-request/_hooks/useBidAccessMode';

interface SummaryOrganizationSelectorProps {
  managingOrganization: ManagingOrganization | null;
  clientOrganization: ManagingOrganization | null;
  managingOrganizations: ManagingOrganization[];
  clientOrganizations: ManagingOrganization[];
  loadingOrganizations: boolean;
  onManagingOrgChange: (org: ManagingOrganization) => void;
  onClientOrgChange: (org: ManagingOrganization | null) => void;
  currentOrganization?: { id: string; name: string } | null;
}

export const SummaryOrganizationSelector = ({
  managingOrganization,
  clientOrganization,
  managingOrganizations,
  clientOrganizations,
  loadingOrganizations,
  onManagingOrgChange,
  onClientOrgChange,
  currentOrganization,
}: SummaryOrganizationSelectorProps) => {
  const bidAccessMode = useBidAccessMode();
  const isPmAccess = bidAccessMode === 'pm';

  const clientOptions = [
    ...(clientOrganization &&
    !clientOrganizations.some((o) => String(o.id) === String(clientOrganization.id))
      ? [{ value: String(clientOrganization.id), label: clientOrganization.name }]
      : []),
    ...clientOrganizations.map((org) => ({ value: String(org.id), label: org.name })),
  ];

  const managingOptions = [
    ...(managingOrganization &&
    !managingOrganizations.some((o) => String(o.id) === String(managingOrganization.id))
      ? [{ value: String(managingOrganization.id), label: managingOrganization.name }]
      : []),
    ...managingOrganizations.map((org) => ({ value: String(org.id), label: org.name })),
  ];

  return (
    <Card size='small' variant='contained' color='secondary' style={{ flexGrow: 0 }}>
      <CardHeader
        divider
        cardTitle='Client Organization'
        startSlot={<IconBuilding />}
        align='center'
      />
      <CardContent>
        <div style={{ maxWidth: '100%' }}>
          {isPmAccess ? (
            // Project Manager: Show client organization selector
            <>
              <Select
                label='Client Organization'
                required
                placeholder={
                  loadingOrganizations ? 'Loading organizations...' : 'Choose client organization'
                }
                size='large'
                variant='classic'
                value={clientOrganization?.id || ''}
                onValueChange={(value) => {
                  const selectedOrg =
                    clientOrganizations.find((org) => String(org.id) === String(value)) ||
                    (clientOrganization && String(clientOrganization.id) === String(value)
                      ? clientOrganization
                      : null);
                  onClientOrgChange(selectedOrg);
                }}
                options={clientOptions}
                disabled={loadingOrganizations || clientOptions.length === 0}
                className='bid-request__client-org-select'
              />
              {!loadingOrganizations && clientOptions.length === 0 && (
                <Callout color='error' mt='2' size='small'>
                  No client organizations available
                </Callout>
              )}
              {currentOrganization && (
                <Flex mt='2' gap='2' align='center'>
                  <Text size='2xsmall' color='gray'>
                    Managing organization: <Badge>{currentOrganization.name}</Badge>
                  </Text>
                </Flex>
              )}
            </>
          ) : (
            // Client: Show managing organization selector
            <>
              <Select
                placeholder={
                  loadingOrganizations ? 'Loading organizations...' : 'Choose managing organization'
                }
                size='small'
                variant='contained'
                value={managingOrganization ? String(managingOrganization.id) : ''}
                onValueChange={(value) => {
                  const selectedOrg = managingOrganizations.find(
                    (org) => String(org.id) === String(value),
                  );
                  if (selectedOrg) {
                    onManagingOrgChange(selectedOrg);
                    console.log('✅ Selected managing organization:', selectedOrg);
                  } else {
                    console.warn('⚠️ Selected organization not found in list:', value);
                  }
                }}
                options={managingOptions}
                disabled={loadingOrganizations || managingOptions.length === 0}
                className='bid-request__managing-org-select'
              />
              {!loadingOrganizations && managingOptions.length === 0 && (
                <Callout color='error' mt='2' size='small'>
                  No managing organizations available
                </Callout>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
