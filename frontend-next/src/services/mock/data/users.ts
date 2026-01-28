// services/mock/users.ts
import type { User } from '@/types/AppData';

const now = new Date().toISOString();

const baseUser: Omit<User, 'account'> = {
  id: '415ca848-561b-4061-8a86-ee2f7041ad34',
  uuid: '415ca848-561b-4061-8a86-ee2f7041ad34',
  email: 'mockeduser@gmail.com',
  first_name: null,
  last_name: null,
  name: 'Mocked User',
  active: true,
  created_at: '2025-08-20T07:21:20Z',
  updated_at: '2025-11-12T12:30:58Z',
};

export const MOCK_USER_ACCESS: Record<string, User['account']['access']> = {
  'mock-uuid-1': {
    modules: {
      pm: true,
      core: true,
      client: true,
    },
  },
  'mock-uuid-2': {
    modules: {
      pm: false,
      core: false,
      client: true,
    },
  },
  'mock-uuid-3': {
    modules: {
      pm: true,
      core: true,
      client: true,
    },
  },
};

export const MOCK_USER_ACCOUNT: Record<string, { account: User['account'] }> = {
  'mock-uuid-1': {
    account: {
      uuid: '66b21f4a50cc',
      organization: {
        uuid: 'be4c6b6b-38ed-48eb-866f-d2f6cfc1da57',
        zendesk_id: 23275512784157,
        name: 'Cliniphai',
      },
      role: {
        uuid: '5cbca63e-8ee2-46d2-8de5-cd19db1ece2a',
        name: 'Project Manager',
        permissions: {
          pm: [
            {
              code: 'users',
              mode: 'read',
              name: 'Users',
              entities: {},
            },
            {
              code: 'projects',
              mode: 'manage',
              name: 'Projects',
              entities: {},
            },
            {
              code: 'bids',
              mode: 'manage',
              name: 'Bids',
              entities: {},
            },
            {
              code: 'tasks',
              mode: 'manage',
              name: 'Source Document',
              entities: {},
            },
            {
              code: 'comments',
              mode: 'manage',
              name: 'Comments',
              entities: {},
            },
          ],
          core: [
            {
              code: 'comments',
              mode: 'read',
              name: 'Comments',
              entities: {},
            },
          ],
          client: [
            {
              code: 'bids',
              mode: 'manage',
              name: 'Bids',
              entities: {},
            },
          ],
        },
      },
      active: true,
      access: {
        modules: {
          pm: true,
          core: true,
          client: true,
        },
      },
      created_at: '2025-09-16T18:18:36Z',
      updated_at: '2025-11-12T14:23:11Z',
    },
  },
  'mock-uuid-2': {
    account: {
      uuid: '2a1f71f04586',
      organization: {
        uuid: 'd625a79f',
        zendesk_id: 30568921197213,
        name: 'Test Client Org',
      },
      role: {
        uuid: '180466ffc147bb5e',
        name: 'Client',
        permissions: {
          client: [
            {
              code: 'bids',
              mode: 'manage',
              name: 'Bids',
              entities: {},
            },
            {
              code: 'bids_comments_internal',
              mode: 'manage',
              name: 'Bids Comments (Internal)',
              entities: {},
            },
            {
              code: 'projects',
              mode: 'manage',
              name: 'Projects',
              entities: {},
            },
          ],
          pm: [],
          core: [],
        },
      },
      active: true,
      access: {
        modules: {
          pm: false,
          core: false,
          client: true,
        },
      },
      created_at: '2025-11-12T11:56:07Z',
      updated_at: '2025-11-12T14:22:23Z',
    },
  },
  'mock-uuid-3': {
    account: {
      uuid: '324737f6ddb8',
      organization: {
        uuid: '9d90cbc4-5505-477a-9138-155da5ae1b0d',
        zendesk_id: 29841732516125,
        name: 'Trialt Test',
      },
      role: {
        uuid: 'c30405fc-d653-49b1-80a4-9469e4dfa037',
        name: 'Account Manager',
        permissions: {
          pm: [
            {
              code: 'users',
              mode: 'read',
              name: 'Users',
              entities: {},
            },
            {
              code: 'projects',
              mode: 'manage',
              name: 'Projects',
              entities: {},
            },
            {
              code: 'tasks',
              mode: 'manage',
              name: 'Source Document',
              entities: {},
            },
            {
              code: 'comments',
              mode: 'manage',
              name: 'Comments',
              entities: {},
            },
          ],
          core: [
            {
              code: 'comments',
              mode: 'read',
              name: 'Comments',
              entities: {},
            },
          ],
          client: [
            {
              code: 'bids',
              mode: 'read',
              name: 'Bids',
              entities: {},
            },
            {
              code: 'bids_comments',
              mode: 'read',
              name: 'Bids Comments (All)',
              entities: {},
            },
          ],
        },
      },
      active: true,
      access: {
        modules: {
          pm: true,
          core: true,
          client: true,
        },
      },
      created_at: '2025-09-22T08:40:27Z',
      updated_at: '2025-11-12T14:17:27Z',
    },
  },
};

export function getMockUserForOrg(orgUuid: string): User {
  let mockAccount = MOCK_USER_ACCOUNT[orgUuid]?.account;

  // If not found by exact key, try to find by organization.uuid
  if (!mockAccount) {
    const foundKey = Object.keys(MOCK_USER_ACCOUNT).find(
      (key) => MOCK_USER_ACCOUNT[key]?.account?.organization?.uuid === orgUuid,
    );
    if (foundKey) {
      mockAccount = MOCK_USER_ACCOUNT[foundKey]?.account;
    }
  }

  // If still not found, use the first available mock account as fallback
  if (!mockAccount) {
    const firstAvailableKey = Object.keys(MOCK_USER_ACCOUNT)[0];
    if (firstAvailableKey) {
      mockAccount = MOCK_USER_ACCOUNT[firstAvailableKey]?.account;
    }
  }

  return {
    ...baseUser,
    account: mockAccount
      ? {
          ...mockAccount,
          organization: {
            ...mockAccount.organization,
            uuid: orgUuid,
          },
        }
      : {
          uuid: '',
          organization: {
            uuid: orgUuid,
            zendesk_id: 0,
            name: '',
          },
          role: {
            uuid: '',
            name: '',
            permissions: {
              pm: [],
              core: [],
              client: [],
            },
          },
          active: true,
          access: MOCK_USER_ACCESS[orgUuid] ?? {
            modules: {
              pm: false,
              core: false,
              client: false,
            },
          },
          created_at: now,
          updated_at: now,
        },
  };
}

export function getMockProjectManagerUser(): User {
  return getMockUserForOrg('be4c6b6b-38ed-48eb-866f-d2f6cfc1da57');
}

export function getMockClientUser(): User {
  return getMockUserForOrg('d625a79f');
}

export function getMockAccountManagerUser(): User {
  return getMockUserForOrg('9d90cbc4-5505-477a-9138-155da5ae1b0d');
}

export function getMockUserByRole(orgUuid?: string): User {
  // First, try to find mock by organization UUID
  if (orgUuid) {
    const mockAccount = MOCK_USER_ACCOUNT[orgUuid]?.account;
    if (mockAccount) {
      return {
        ...baseUser,
        account: {
          ...mockAccount,
          organization: {
            ...mockAccount.organization,
            uuid: orgUuid,
          },
        },
      };
    }

    // Try to find by organization.uuid inside mocks
    const foundKey = Object.keys(MOCK_USER_ACCOUNT).find(
      (key) => MOCK_USER_ACCOUNT[key]?.account?.organization?.uuid === orgUuid,
    );
    if (foundKey) {
      const mockAccount = MOCK_USER_ACCOUNT[foundKey]?.account;
      if (mockAccount) {
        return {
          ...baseUser,
          account: {
            ...mockAccount,
            organization: {
              ...mockAccount.organization,
              uuid: orgUuid,
            },
          },
        };
      }
    }

    // If organization not found, select mock based on orgUuid hash to distribute roles
    const availableMocks = Object.keys(MOCK_USER_ACCOUNT);
    if (availableMocks.length > 0) {
      // Simple hash-based selection to ensure consistent role per organization
      const hash = orgUuid.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const selectedIndex = hash % availableMocks.length;
      const selectedKey = availableMocks[selectedIndex];
      const mockAccount = MOCK_USER_ACCOUNT[selectedKey]?.account;

      if (mockAccount) {
        return {
          ...baseUser,
          account: {
            ...mockAccount,
            organization: {
              ...mockAccount.organization,
              uuid: orgUuid,
            },
          },
        };
      }
    }
  }

  // If organization not found and no orgUuid, use role from environment variable
  const mockRole = process.env.NEXT_PUBLIC_MOCK_USER_ROLE?.toLowerCase();

  let mockUser: User;
  switch (mockRole) {
    case 'client':
      mockUser = getMockClientUser();
      break;
    case 'project_manager':
    case 'project manager':
    case 'pm':
      mockUser = getMockProjectManagerUser();
      break;
    case 'account_manager':
    case 'account manager':
      mockUser = getMockAccountManagerUser();
      break;
    default:
      // Default to Project Manager if role not specified
      mockUser = getMockProjectManagerUser();
  }

  // Update organization UUID to match the requested orgUuid
  if (orgUuid && mockUser.account) {
    mockUser = {
      ...mockUser,
      account: {
        ...mockUser.account,
        organization: {
          ...mockUser.account.organization,
          uuid: orgUuid,
        },
      },
    };
  }

  return mockUser;
}
