'use client';

import {
  IconAlertCircle,
  IconCashBanknoteFilled,
  IconClockFilled,
  IconFilesFilled,
  IconMessage2Filled,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { BidsDataGrid } from '@/app/review-bids/_components/BidsDataGrid';
import { StatCard } from '@/app/review-bids/_components/StatCard';
import { StateMessage } from '@/app/review-bids/_components/StateMessage';
import { type IProjectRequest } from '@/app/review-bids/_types';
import { CardHeader, Container, Grid, PageHeader, Section } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidsFilter } from '@/store/selectors/bidsFilterSelectors';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import { setBidsFilter } from '@/store/slices/bidsFilterSlice';

export default function ReviewBidsPage() {
  useRouteGuard(ROUTES.REVIEW_BIDS);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const bidsFilter = useAppSelector(selectBidsFilter);
  const [searchQuery, _setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(bidsFilter ? bidsFilter : 'all');
  const [bidsDataGridData, setBidsDataGridData] = useState<IProjectRequest[]>([]);
  const [totalCount, setTotalCount] = useState<number | undefined>(undefined);
  const organizationIdNumber = Number(currentOrganization?.id);
  const hasValidOrganizationId = Number.isFinite(organizationIdNumber);

  const loading = false;
  const queryError: unknown = null;

  const error: string | null = queryError
    ? queryError instanceof Error
      ? queryError.message
      : 'Failed to load project requests'
    : null;

  // Sync statusFilter with bidsFilter from store
  useEffect(() => {
    if (bidsFilter) {
      setStatusFilter(bidsFilter);
    } else {
      setStatusFilter('all');
    }
  }, [bidsFilter]);

  // Clear filters when leaving the page
  useEffect(() => {
    return () => {
      dispatch(setBidsFilter(null));
    };
  }, [dispatch]);

  // Statistics calculated from BidsDataGrid data (all loaded data, not filtered)
  const totalBids = bidsDataGridData.length;
  const readyForReview = bidsDataGridData.filter((r) => {
    const status = (r.custom_status || r.status)?.toLowerCase();
    return status === 'pending' || status === 'ready for review';
  }).length;
  const awarded = bidsDataGridData.filter((r) => {
    const status = (r.custom_status || r.status)?.toLowerCase();
    return status === 'solved' || status === 'awarded';
  }).length;
  const activeConversations = bidsDataGridData.filter((r) => {
    const status = (r.custom_status || r.status)?.toLowerCase();
    return status === 'open' || status === 'in progress' || status === 'submitted';
  }).length;

  // Filtering will be done inside TanstackTable via externalFilter
  const handleBidClick = useCallback(
    (bidId: number) => {
      router.push(`/review-bids/${bidId}`);
    },
    [router],
  );

  if (error) {
    return (
      <Section size='xsmall' className='page__section review-bids'>
        <Container size='expand' className='projects__section page__container'>
          <PageHeader
            divider
            title='Translation Bids'
            subtitle='Manage and review vendor bids for your translation requests'
          />
          <StateMessage
            variant='error'
            icon={<IconAlertCircle size={48} className='review-bids__error-icon' />}
            message={error ?? 'Failed to load project requests'}
          />
        </Container>
      </Section>
    );
  }

  return (
    <>
      {/*<Section size='none' className='page__section review-bids'>*/}
      <Container size='expand' className='projects__section page__container'>
        <CardHeader
          divider
          size='large'
          cardTitle='Translation Bids'
          contentProps={{ style: { minWidth: '500px', marginRight: 'auto' } }}
          endSlotProps={{ style: { minWidth: '200px', marginLeft: 'initial', flexGrow: 1 } }}
          style={{ flexWrap: 'wrap' }}
          description='Manage and review vendor bids for your translation requests'
          endSlot={
            <Grid
              columns={{ initial: '2', md: '4', lg: '4' }}
              style={{
                gap: 'var(--space-2)',
                width: '100%',
              }}
            >
              <StatCard
                icon={<IconFilesFilled />}
                label='Total Bids'
                value={totalBids}
                total={totalCount}
                iconColor='default'
              />
              <StatCard
                icon={<IconClockFilled />}
                label='Ready for Review'
                value={readyForReview}
                iconColor='warning'
              />
              <StatCard
                icon={<IconCashBanknoteFilled />}
                label='Awarded'
                value={awarded}
                iconColor='success'
              />
              <StatCard
                icon={<IconMessage2Filled />}
                label='Active Conversations'
                value={activeConversations}
                iconColor='info'
              />
            </Grid>
          }
        />

        {/* New DataGrid Table */}

        <BidsDataGrid
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          onRowClick={handleBidClick}
          organizationId={hasValidOrganizationId ? organizationIdNumber : undefined}
          loading={loading && bidsDataGridData.length === 0}
          onDataChange={setBidsDataGridData}
          onTotalCountChange={setTotalCount}
        />
      </Container>
      {/*</Section>*/}
    </>
  );
}
