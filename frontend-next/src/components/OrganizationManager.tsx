'use client';

import { IconBuilding } from '@tabler/icons-react';
import React, { useEffect } from 'react';
import { Text } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';

interface OrganizationManagerProps {
  className?: string;
}

export const OrganizationManager: React.FC<OrganizationManagerProps> = ({ className }) => {
  const { currentOrganization, organizations, setCurrentOrganization } = useAppData();

  // Automatically set Cliniphai as current organization if not selected
  useEffect(() => {
    if (!currentOrganization && organizations.length > 0) {
      // Search for Cliniphai organization
      const cliniphaiOrg = organizations.find((org) => org.id === 'org-cliniphai');
      if (cliniphaiOrg) {
        setCurrentOrganization(cliniphaiOrg.id);
      } else {
        // If Cliniphai not found, take the first available
        setCurrentOrganization(organizations[0].id);
      }
    }
  }, [currentOrganization, organizations, setCurrentOrganization]);

  // Always show current organization (or Cliniphai by default)
  const displayOrganization = currentOrganization || {
    id: 'org-cliniphai',
    name: 'Cliniphai',
    description: 'Main Cliniphai organization for clinical translation management',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className={className}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          background: 'var(--green-3)',
          border: '1px solid var(--green-6)',
          borderRadius: 6,
          fontSize: 12,
          color: 'var(--green-11)',
        }}
      >
        <IconBuilding size={18} style={{ fontSize: 16 }} />
        <Text size='2xsmall' weight='medium' color='textPrimary'>
          Current organization: {displayOrganization.name}
        </Text>
      </div>
    </div>
  );
};
