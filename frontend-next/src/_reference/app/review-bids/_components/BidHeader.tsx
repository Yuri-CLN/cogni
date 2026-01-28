'use client';

import { IconArrowLeft } from '@tabler/icons-react';
import React, { type FC } from 'react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { Button, CardHeader, DataCell, DataList } from '@/components/ui';

interface BidHeaderProps {
  projectRequest: IProjectRequest;
  onBack: () => void;
  onEdit: () => void;
}

export const BidHeader: FC<BidHeaderProps> = ({ projectRequest, onBack, onEdit }) => {
  void onEdit;
  const bidDisplayId = `BID-${String(projectRequest.id).padStart(3, '0')}`;

  return (
    <CardHeader
      divider
      style={{ alignItems: 'flex-end' }}
      tagline={
        <Button startIcon={<IconArrowLeft />} variant='ghost' onClick={onBack} mb='2' size='xsmall'>
          Back to Bids
        </Button>
      }
      endSlot={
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
        ></DataList>
      }
      cardTitle={`${bidDisplayId} - ${projectRequest.subject}`}
      // className='review-bid-page__header'
      /*description={
        <Flex
          className='review-bid-page__subtitle'
          style={{ whiteSpace: 'nowrap', textAlign: 'right' }}
        >
          <span>Created {formatRelativeTime(projectRequest.created_at)}</span>
          <span>•</span>
          <span>Updated {formatRelativeTime(projectRequest.updated_at)}</span>
        </Flex>
      }*/
    ></CardHeader>
  );
};
