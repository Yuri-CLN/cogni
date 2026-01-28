'use client';

import { IconClock, IconFileCheckFilled } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ChangesReview } from '@/app/bid-request/_components/ChangesReview';
import { StepsChangeButtons } from '@/app/bid-request/_components/StepsChangeButtons';
import { SummaryFilesList } from '@/app/bid-request/_components/SummaryFilesList';
import { SummaryMilestones } from '@/app/bid-request/_components/SummaryMilestones';
import { SummaryOrganizationSelector } from '@/app/bid-request/_components/SummaryOrganizationSelector';
import { SummaryProjectOverview } from '@/app/bid-request/_components/SummaryProjectOverview';
import { SummarySubmissionState } from '@/app/bid-request/_components/SummarySubmissionState';
import { useBidChangesDetection } from '@/app/bid-request/_hooks/useBidChangesDetection';
import { useBidSubmission } from '@/app/bid-request/_hooks/useBidSubmission';
import { useOrganizationsLoader } from '@/app/bid-request/_hooks/useOrganizationsLoader';
import {
  Badge,
  Box,
  Callout,
  Card,
  CardContent,
  CardHeader,
  Flex,
  Grid,
  Spinner,
} from '@/components/ui';
import { toast } from '@/hooks/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidState } from '@/store/selectors/bidSelectors';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import {
  resetBidState,
  setClientOrganization,
  setManagingOrganization,
} from '@/store/slices/bidSlice';
import { setManagingOrganization as setOrganizationsManagingOrganization } from '@/store/slices/organizationsSlice';
import { useBidAccessMode } from '@/app/bid-request/_hooks/useBidAccessMode';

export const SummaryStep = () => {
  const dispatch = useAppDispatch();
  const {
    files,
    placeholders,
    bidId,
    targetLanguages,
    timelineSettings,
    projectInformation,
    managingOrganization,
    clientOrganization,
  } = useAppSelector(selectBidState);
  const totalWords = [...files, ...placeholders].reduce(
    (sum, item) => sum + (Number(item.word_count) || 0),
    0,
  );
  const { isSubmitting, submissionResult, submitBid } = useBidSubmission();
  const [isRedirecting, setIsRedirecting] = useState(false);

  const router = useRouter();
  const bidAccessMode = useBidAccessMode();
  const isPmAccess = bidAccessMode === 'pm';
  const currentOrganization = useAppSelector(selectCurrentOrganization);

  // Use custom hooks for data loading
  const { managingOrganizations, clientOrganizations, loadingOrganizations } =
    useOrganizationsLoader();
  const { bidChanges, isLoadingChanges } = useBidChangesDetection();

  const handleBidSubmit = async () => {
    const hasDocs = (files?.length ?? 0) > 0 || (placeholders?.length ?? 0) > 0;
    const hasLanguages = (targetLanguages?.length ?? 0) > 0;
    const orgOk = isPmAccess ? !!clientOrganization : !!managingOrganization;

    if (!hasDocs || !hasLanguages || !orgOk) {
      toast.error({
        title: 'Missing required fields',
        description: !hasDocs
          ? 'Please upload at least one file or add a placeholder.'
          : !hasLanguages
            ? 'Please select at least one target language.'
            : 'Please select an organization.',
      });
      return;
    }
    await submitBid();
  };

  const handleReset = useCallback(() => {
    dispatch(resetBidState());
  }, [dispatch]);

  const handleManagingOrgChange = useCallback(
    (org: { id: string; name: string }) => {
      dispatch(setManagingOrganization(org));
      dispatch(setOrganizationsManagingOrganization(org));
    },
    [dispatch],
  );

  const handleClientOrgChange = useCallback(
    (org: { id: string; name: string } | null) => {
      dispatch(setClientOrganization(org));
    },
    [dispatch],
  );

  useEffect(() => {
    if (submissionResult && submissionResult.success) {
      // Keep the success screen visible briefly before redirecting.
      const delayMs = bidId ? 900 : 1000;

      const timeoutId = window.setTimeout(() => {
        setIsRedirecting(true);

        // Always redirect to a deterministic route.
        const targetId = submissionResult.bidId ?? bidId;
        if (targetId) {
          router.push(`/review-bids/${targetId}`);
        } else {
          router.push('/review-bids');
        }

        handleReset();
      }, delayMs);

      return () => {
        window.clearTimeout(timeoutId);
      };
    }
    return undefined;
  }, [submissionResult, router, handleReset, bidId]);

  if (isRedirecting) return null;

  if (isSubmitting || submissionResult) {
    return (
      <SummarySubmissionState
        isSubmitting={isSubmitting}
        submissionResult={submissionResult}
        onRetry={() => {
          void handleBidSubmit();
        }}
      />
    );
  }

  return (
    <>
      {/* Show changes review for bid updates */}
      {bidId && (
        <Box mb='4'>
          {isLoadingChanges ? (
            <Callout
              variant='soft'
              color='default'
              icon={<Spinner size='1' />}
              title='Loading changes comparison...'
            />
          ) : bidChanges && bidChanges.hasChanges ? (
            <ChangesReview changes={bidChanges} />
          ) : bidChanges && !bidChanges.hasChanges ? (
            <Callout
              color='success'
              variant='surface'
              icon={<IconFileCheckFilled />}
              title='No changes detected - your bid request is up to date'
            />
          ) : null}
        </Box>
      )}

      <Card className='bid-request__summary-card'>
        <CardHeader
          cardTitle='Request Summary'
          description='Review your translation request details'
          endSlot={
            timelineSettings.rush_job ? (
              <Badge color='warning' size='large' startIcon={<IconClock />}>
                Rush Job
              </Badge>
            ) : undefined
          }
        />
        <CardContent className='bid-request__summary-content'>
          <Grid columns='2' gap='4' justify='start'>
            <Flex direction='column' gap='2'>
              <SummaryProjectOverview
                projectInformation={projectInformation}
                files={files}
                placeholders={placeholders}
                totalWords={totalWords}
                targetLanguages={targetLanguages}
                timelineSettings={timelineSettings}
              />

              <SummaryMilestones
                timelineSettings={timelineSettings}
                files={files}
                placeholders={placeholders}
              />
            </Flex>

            <Flex direction='column' gap='4'>
              <SummaryOrganizationSelector
                managingOrganization={managingOrganization}
                clientOrganization={clientOrganization}
                managingOrganizations={managingOrganizations}
                clientOrganizations={clientOrganizations}
                loadingOrganizations={loadingOrganizations}
                onManagingOrgChange={handleManagingOrgChange}
                onClientOrgChange={handleClientOrgChange}
                currentOrganization={currentOrganization}
              />

              <SummaryFilesList files={files} placeholders={placeholders} />
            </Flex>
          </Grid>
        </CardContent>
      </Card>
      <StepsChangeButtons
        onSubmit={() => {
          void handleBidSubmit();
        }}
        isDisabled={
          // keep the old org requirement, but also block invalid submissions
          (isPmAccess ? !clientOrganization : !managingOrganization) ||
          ((files?.length ?? 0) === 0 && (placeholders?.length ?? 0) === 0) ||
          (targetLanguages?.length ?? 0) === 0
        }
        isSubmitting={isSubmitting}
      />
    </>
  );
};
