'use client';

import { IconLayoutKanban, IconSearch } from '@tabler/icons-react';
import React from 'react';
import { Button, EmptyContent } from '@/components/ui';

interface ClientProjectsEmptyStateProps {
  hasFilter: boolean;
  onClearFilters: () => void;
}

const ClientProjectsEmptyState = ({ hasFilter, onClearFilters }: ClientProjectsEmptyStateProps) => {
  if (hasFilter) {
    return (
      <EmptyContent
        withIconBox
        variant='outlined'
        title='No projects match your search'
        description="Try adjusting your search criteria to find the projects you're looking for."
        icon={<IconSearch />}
        size='large'
        state='default'
        actions={<Button onClick={onClearFilters}>Clear Filter</Button>}
      />
    );
  }

  return (
    <EmptyContent
      withIconBox
      variant='outlined'
      title='No projects yet'
      description='There are no projects for the selected organization. Projects will appear here when they are created for this organization.'
      icon={<IconLayoutKanban />}
      size='large'
      state='default'
    />
  );
};

export default ClientProjectsEmptyState;
