'use client';

import { motion } from 'framer-motion';
import { IconClock, IconCurrencyDollar, IconFileText } from '@tabler/icons-react';
import { useParams, useRouter } from 'next/navigation';
import { type CSSProperties, useMemo, useState } from 'react';
import { BidHeader } from '@/app/review-bids/_components/BidHeader';
import { ChatCard } from '@/app/review-bids/_components/ChatCard';
import { ErrorDisplay } from '@/app/review-bids/_components/ErrorDisplay';
import { FilesToTranslateCard } from '@/app/review-bids/_components/FilesToTranslateCard';
import { PricingBreakdownCard } from '@/app/review-bids/_components/PricingBreakdownCard';
import { ProjectDetailsCard } from '@/app/review-bids/_components/ProjectDetailsCard';
import { ProjectOverviewCard } from '@/app/review-bids/_components/ProjectOverviewCard';
import { TimelineCard } from '@/app/review-bids/_components/TimelineCard';

import { useComments } from '@/app/review-bids/_hooks/useComments';
import { useProjectRequest } from '@/app/review-bids/_hooks/useProjectRequest';
import {
  Card,
  CardContent,
  CardHeader,
  EmptyContent,
  Flex,
  Grid,
  Loader,
  ScrollArea,
  Tabs,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { usePageTitle, useScrollArea } from '@/hooks';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import { setManagingOrganization as setOrganizationsManagingOrganization } from '@/store/slices/organizationsSlice';

export default function BidRequestDetailPage() {
  useRouteGuard(ROUTES.REVIEW_BIDS);

  const { id } = useParams();
  const bidId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>('files');

  // Disable ScrollArea in AppLayout for this page
  useScrollArea({ enabled: false });

  const dispatch = useAppDispatch();
  useAppSelector(selectCurrentOrganization);

  const { projectRequest, loading, error, refetch } = useProjectRequest(bidId);
  const { comments, loading: commentsLoading, sendMessage } = useComments(bidId);

  // Set dynamic page title
  usePageTitle({
    dynamicTitle: bidId ? `BID-${String(bidId).padStart(3, '0')}` : null,
    title: 'Review Bids',
  });

  const isProjectLocked = useMemo(() => {
    if (!projectRequest) return false;
    const statusName = (projectRequest.custom_status || '').trim().toLowerCase();
    return statusName === 'awarded' || statusName === 'cancelled';
  }, [projectRequest]);

  const handleEdit = () => {
    if (!projectRequest) return;

    // Navigate to deterministic edit route (hydration happens on that page).
    const editId = projectRequest?.id ?? null;
    if (editId) {
      const managingOrganization =
        projectRequest.parameters?.managing_organization ||
        projectRequest.organizations?.managing_organization ||
        null;
      dispatch(setOrganizationsManagingOrganization(managingOrganization));
      router.push(`/bid-request/edit/${editId}`);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6 }}
        className='loader-wrapper-empty'
      >
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Loading bid...'
          state='info'
          size='small'
          disableAnimation
        />
      </motion.div>
    );
  }

  if (error || !projectRequest)
    return (
      <ErrorDisplay
        error={error}
        onRetry={() => {
          void refetch();
        }}
      />
    );

  return (
    <Card
      size='small'
      isPanel
      disablePadding
      style={{
        flex: '1',
        display: 'flex',
        flexDirection: 'column',
        // maxHeight: 'calc(100vh - 74px)',
        overflow: 'hidden',
      }}
    >
      <BidHeader
        projectRequest={projectRequest}
        onBack={() => {
          router.push('/review-bids');
        }}
        onEdit={handleEdit}
      />
      <>
        <Grid
          style={
            {
              flex: '1',
              display: 'grid',
              padding: '0 !important',
              gridTemplateColumns: '350px 1fr 350px',
              overflow: 'hidden',
              height: '100%',
              // maxHeight: 'calc(100vh - var(--header-height))',
              '--card-header-height': 'var(--space-8)',
            } as CSSProperties
          }
        >
          {/* Column 1: Project Overview */}
          <ProjectOverviewCard
            projectRequest={projectRequest}
            mode='interactive'
            showLastUpdated={false}
            showDueDate={false}
            showTotalPrice={true}
            showStatusSelector={true}
            showActions={true}
            onEdit={handleEdit}
            refetch={() => {
              void refetch();
            }}
          />

          {/* Column 2: Tabbed Content */}
          <Tabs.Root style={{ display: 'contents' }} value={activeTab} onValueChange={setActiveTab}>
            <Card isPanel disablePadding size='small'>
              {/* Tab Navigation */}
              <CardHeader
                divider
                fixedHeight
                style={{ flex: 1 }}
                contentProps={{ style: { alignSelf: 'flex-end' } }}
              >
                <Tabs.List color='gray' className='tabs__list_header'>
                  <Tabs.Trigger value='files' icon={<IconFileText />}>
                    Files
                  </Tabs.Trigger>
                  <Tabs.Trigger value='pricing' icon={<IconCurrencyDollar />}>
                    Pricing
                  </Tabs.Trigger>
                  <Tabs.Trigger value='timeline' icon={<IconClock />}>
                    Timeline
                  </Tabs.Trigger>
                </Tabs.List>
              </CardHeader>

              {/* Tab Content */}
              <ScrollArea>
                <CardContent style={{ padding: 'var(--card-padding)' }}>
                  <Tabs.Content value='files'>
                    <Flex direction='column'>
                      <FilesToTranslateCard projectRequest={projectRequest} />
                      <ProjectDetailsCard projectRequest={projectRequest} />
                    </Flex>
                  </Tabs.Content>

                  <Tabs.Content value='pricing'>
                    <PricingBreakdownCard projectRequest={projectRequest} />
                  </Tabs.Content>

                  <Tabs.Content value='timeline'>
                    <TimelineCard projectRequest={projectRequest} />
                  </Tabs.Content>
                </CardContent>
              </ScrollArea>
            </Card>
          </Tabs.Root>

          {/* Column 3: Communications */}
          <ChatCard
            bidId={bidId!}
            comments={comments}
            commentsLoading={commentsLoading}
            onSendMessage={sendMessage}
            isLocked={isProjectLocked}
          />
        </Grid>
      </>
    </Card>
  );
}
