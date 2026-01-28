'use client';

import clsx from 'clsx';
import { IconAlertCircle } from '@tabler/icons-react';
import React from 'react';
import { BidsHeader, BidsMetricsDisplay } from './components/BidsHeader';
import { BidsStatusDistribution } from './components/BidsStatusDistribution';
import { RecentBidsList } from './components/RecentBidsList';
import { useBidsDashboard } from './hooks/useBidsDashboard';
import { Card, CardContent, EmptyContent, Inset, Loader } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidsFilter } from '@/store/selectors/bidsFilterSelectors';
import { setBidsFilter } from '@/store/slices/bidsFilterSlice';

interface ClientBidsDashboardProps {
  className?: string;
}

export const ClientBidsDashboard: React.FC<ClientBidsDashboardProps> = ({ className }) => {
  const dispatch = useAppDispatch();
  const bidsFilter = useAppSelector(selectBidsFilter);
  const { statusDistribution, recentBids, metrics, loading, error } = useBidsDashboard();

  const handleClearFilter = () => {
    dispatch(setBidsFilter(null));
  };

  const handleStatusClick = (status: string) => {
    dispatch(setBidsFilter(status.toLowerCase()));
  };

  if (loading) {
    return (
      <Card color='secondary' variant='contained'>
        <BidsHeader metrics={metrics} filter={bidsFilter} onClearFilter={handleClearFilter} />
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Loading bids...'
          state='info'
          size='small'
          disableAnimation
        />
      </Card>
    );
  }

  if (error) {
    return (
      <Card color='secondary' variant='contained'>
        <BidsHeader metrics={metrics} filter={bidsFilter} onClearFilter={handleClearFilter} />

        <EmptyContent
          size={'small'}
          withIconBox
          icon={<IconAlertCircle />}
          title='Error fetching bids'
          description={error}
          state='error'
        />
      </Card>
    );
  }

  return (
    <Card
      size='medium'
      className={clsx(className, 'client-dashboard__card')}
      variant='contained'
      color='secondary'
    >
      <BidsHeader metrics={metrics} filter={bidsFilter} onClearFilter={handleClearFilter} />
      <Inset side='x'>
        <Card variant='contained'>
          <CardContent className='client-dashboard__card-content'>
            <BidsMetricsDisplay metrics={metrics} filter={bidsFilter} />
            <BidsStatusDistribution
              statusDistribution={statusDistribution}
              totalBids={metrics.totalBids}
              filter={bidsFilter}
              onStatusClick={handleStatusClick}
            />
          </CardContent>
        </Card>
      </Inset>
      <RecentBidsList bids={recentBids} />
    </Card>
  );
};
