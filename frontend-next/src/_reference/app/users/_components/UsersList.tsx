import { IconSearch, IconUsers } from '@tabler/icons-react';
import React from 'react';
import { UserCard } from './UserCard';
import { UsersCardsSkeleton } from './UsersCardsSkeleton';
import { EmptyContent, Section } from '@/components/ui';
import type { User } from '@/types/AppData';

interface UsersListProps {
  users: User[];
  filteredUsers: User[];
  isLoading: boolean;
  addUserButton?: React.ReactNode;
  currentOrganizationId?: string;
}

export function UsersList({
  users,
  filteredUsers,
  isLoading,
  addUserButton,
  currentOrganizationId,
}: UsersListProps) {
  console.log('[UsersList] Props:', {
    usersCount: users.length,
    filteredUsersCount: filteredUsers.length,
    isLoading,
    users: users,
    filteredUsers: filteredUsers,
  });

  // Show skeleton on initial load
  if (isLoading && users.length === 0) {
    return <UsersCardsSkeleton />;
  }

  return (
    <Section>
      {isLoading && users.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            marginBottom: '16px',
            backgroundColor: 'var(--gray-2)',
            borderRadius: '8px',
            border: '1px solid var(--gray-5)',
          }}
        >
          <div
            style={{
              width: '16px',
              height: '16px',
              border: '2px solid var(--gray-6)',
              borderTop: '2px solid var(--accent-9)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginRight: '8px',
            }}
          />
          <span style={{ fontSize: '14px', color: 'var(--gray-10)' }}>Refreshing users...</span>
        </div>
      )}

      {filteredUsers.length === 0 ? (
        users.length === 0 ? (
          <EmptyContent
            withIconBox
            variant='outlined'
            title='No users yet'
            description='Get started by adding your first team member. You can invite users, assign roles, and manage permissions.'
            icon={<IconUsers />}
            size='large'
            state='default'
          >
            {addUserButton}
          </EmptyContent>
        ) : (
          <EmptyContent
            withIconBox
            variant='outlined'
            title='No users match your filters'
            description="Try adjusting your search or filter criteria to find the users you're looking for."
            icon={<IconSearch />}
            size='large'
            state='default'
          />
        )
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '12px',
          }}
        >
          {filteredUsers.map((user) => (
            <UserCard key={user.id} user={user} currentOrganizationId={currentOrganizationId} />
          ))}
        </div>
      )}
    </Section>
  );
}
