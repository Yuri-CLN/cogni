'use client';

import { IconArrowLeft, IconFileText, IconTarget } from '@tabler/icons-react';
import React, { type FC } from 'react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { Button, CardHeader, DataCell, DataList, SegmentedControl } from '@/components/ui';

interface ClientProjectHeaderProps {
  projectRequest: IProjectRequest;
  onBack: () => void;
  activeTab: 'overview' | 'milestones';
  onTabChange: (tab: 'overview' | 'milestones') => void;
}

export const ClientProjectHeader: FC<ClientProjectHeaderProps> = ({
  projectRequest,
  onBack,
  activeTab,
  onTabChange,
}) => {
  const projectTitle = projectRequest.subject || 'Untitled Project';

  return (
    <CardHeader
      divider
      style={{ alignItems: 'end' }}
      tagline={
        <Button startIcon={<IconArrowLeft />} variant='ghost' onClick={onBack} mb='2' size='xsmall'>
          Back to Projects
        </Button>
      }
      endSlot={
        <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--space-6)' }}>
          <DataList
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}
            orientation='vertical'
            items={[
              {
                label: 'Created',
                value: <DataCell noWrapper type='datetime' value={projectRequest.created_at} />,
              },
              {
                label: 'Updated',
                value: <DataCell type='datetime' value={projectRequest.updated_at} />,
              },
            ]}
          />
          <SegmentedControl
            items={[
              { value: 'overview', label: 'Overview', icon: <IconFileText size={14} /> },
              { value: 'milestones', label: 'Milestones', icon: <IconTarget size={14} /> },
            ]}
            value={activeTab}
            onValueChange={(value) => onTabChange(value as 'overview' | 'milestones')}
            size='medium'
          />
        </div>
      }
      cardTitle={
        <>
          {projectTitle} (<DataCell noWrapper type='id' size='inherit' value={projectRequest.id} />)
        </>
      }
    />
  );
};
