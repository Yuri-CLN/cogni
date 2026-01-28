import type { Organization } from '@/types/AppData';

const now = new Date().toISOString();

export const MOCK_ORGANIZATIONS: Record<string, Organization[]> = {
  staging: [
    {
      id: '23275512784157',
      zendesk_id: 23275512784157,
      uuid: 'mock-uuid-1',
      name: 'Cliniphai',
      description: 'This is a mocked organization for Project Manager',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '30568921197213',
      zendesk_id: 30568921197213,
      uuid: 'mock-uuid-2',
      name: 'Test Client Org',
      description: 'This is a mocked organization for Client',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '29841732516125',
      zendesk_id: 29841732516125,
      uuid: 'mock-uuid-3',
      name: 'Trialt Test',
      description: 'This is a mocked organization for Account Manager',
      createdAt: now,
      updatedAt: now,
    },
  ],
  inv: [
    {
      id: '22596654490780',
      zendesk_id: 22596654490780,
      uuid: 'mock-uuid-1',
      name: 'Cliniphai',
      description: 'This is a mocked organization for Project Manager',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '22596667802012',
      zendesk_id: 22596667802012,
      uuid: 'mock-uuid-2',
      name: 'Test Client Org',
      description: 'This is a mocked organization for Client',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '22965071479580',
      zendesk_id: 22965071479580,
      uuid: 'mock-uuid-3',
      name: 'TCliniphai',
      description: 'This is a mocked organization for Account Manager',
      createdAt: now,
      updatedAt: now,
    },
  ],
  uat: [
    {
      id: '24833287722397',
      zendesk_id: 24833287722397,
      uuid: 'mock-uuid-1',
      name: 'Cliniphai',
      description: 'This is a mocked organization for Project Manager',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '30568926767773',
      zendesk_id: 30568926767773,
      uuid: 'mock-uuid-2',
      name: 'Test Client Org',
      description: 'This is a mocked organization for Client',
      createdAt: now,
      updatedAt: now,
    },
  ],
};
