'use client';

import { IconFileText, IconX } from '@tabler/icons-react';
import clsx from 'clsx';
import type { BidsMetrics } from '../hooks/useBidsDashboard';
import { Badge, Button, CardHeader } from '@/components/ui';

interface BidsHeaderProps {
  metrics: BidsMetrics;
  filter: string | null;
  onClearFilter: () => void;
}

export function BidsHeader({ metrics, filter, onClearFilter }: BidsHeaderProps) {
  void metrics;
  return (
    <CardHeader
      startSlot={<IconFileText />}
      cardTitle={
        <>
          Bids Overview
          {filter && (
            <Badge
              ml='2'
              endIcon={
                <Button isIconOnly size='xsmall' variant='ghost' onClick={onClearFilter}>
                  <IconX />
                </Button>
              }
            >
              <span>Filtered: {filter}</span>
            </Badge>
          )}
        </>
      }
    />
  );
}

export function BidsMetricsDisplay({
  metrics,
  filter,
}: {
  metrics: BidsMetrics;
  filter: string | null;
}) {
  return (
    <div className='client-dashboard__header'>
      <h3 className='client-dashboard__header-title'></h3>
      <div
        className={clsx(
          'client-dashboard__header-subtitle',
          'client-dashboard__header-subtitle-with-margin',
        )}
      >
        <span>
          {metrics.totalBids} {filter ? 'filtered' : 'total'} bids
        </span>
        <span>${metrics.totalValue.toLocaleString()}</span>
      </div>
      <div className='client-dashboard__active-conversations'>
        <div className='client-dashboard__active-conversations-dot' />
        {metrics.activeConversations} active conversations today
      </div>
    </div>
  );
}
