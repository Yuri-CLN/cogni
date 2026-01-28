import { IconSearch } from '@tabler/icons-react';
import React from 'react';
import { Flex, Section, Text, TextField } from '@/components/ui';

interface UsersFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalUsers?: number;
  filteredCount?: number;
  addUserButton?: React.ReactNode;
}

export function UsersFilters({
  searchQuery,
  onSearchChange,
  addUserButton,
  totalUsers,
  filteredCount,
}: UsersFiltersProps) {
  return (
    <Section size='none'>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 'var(--space-2)',
          marginBottom: 'var(--space-4)',
          gap: '16px',
        }}
      >
        <Flex gap='3' align='center' style={{ flex: 1 }}>
          <div style={{ minWidth: '320px', maxWidth: '400px' }}>
            <TextField
              placeholder='Search users...'
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
              startSlot={<IconSearch size={16} style={{ color: 'var(--gray-9)' }} />}
              size='small'
              variant='outlined'
            />
          </div>

          {(totalUsers !== undefined || filteredCount !== undefined) && (
            <Text ml='auto' size='small' color='gray'>
              {filteredCount !== undefined && totalUsers !== undefined
                ? `${filteredCount} of ${totalUsers} users`
                : totalUsers !== undefined
                  ? `${totalUsers} users`
                  : ''}
            </Text>
          )}
        </Flex>
        {addUserButton}
      </div>
    </Section>
  );
}
