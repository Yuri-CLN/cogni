'use client';

import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ProjectInformationStep } from '@/app/bid-request/_components/ProjectInformationStep';
import { SummaryStep } from '@/app/bid-request/_components/SummaryStep';
import { TimelineSettingsStep } from '@/app/bid-request/_components/TimelineSettingsStep';
import { TranslationConfigStep } from '@/app/bid-request/_components/TranslationConfigStep';
import { UploadFilesStep } from '@/app/bid-request/_components/UploadFilesStep';
import { mapProjectRequestToBidState } from '@/app/bid-request/_utils/mapProjectRequestToBidState';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { Container, EmptyContent, Loader } from '@/components/ui';
import { api } from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidStep } from '@/store/selectors/bidSelectors';
import {
  resetBidState,
  setBidId,
  setBidStep,
  setBidSubject,
  setClientOrganization,
  setFiles,
  setManagingOrganization,
  setPlaceholders,
  setProjectInformation,
  setTargetLanguages,
  setTimelineSettings,
} from '@/store/slices/bidSlice';

const steps = [
  { key: 'upload-files-step', component: UploadFilesStep },
  { key: 'translation-config-step', component: TranslationConfigStep },
  { key: 'timeline-setting-step', component: TimelineSettingsStep },
  { key: 'project-information-step', component: ProjectInformationStep },
  { key: 'summary-step', component: SummaryStep },
];

export default function BidRequestEditPage() {
  const params = useParams();
  const rawId = params?.id;
  const bidIdParam = Array.isArray(rawId) ? rawId[0] : rawId;

  const dispatch = useAppDispatch();
  const bidStep = useAppSelector(selectBidStep);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastLoadedIdRef = useRef<string | null>(null);

  const StepComponent = useMemo(() => steps[bidStep - 1]?.component, [bidStep]);

  useEffect(() => {
    if (!bidIdParam) return;
    if (lastLoadedIdRef.current === bidIdParam) return;

    lastLoadedIdRef.current = bidIdParam;
    setIsLoading(true);
    setError(null);

    const parsed = Number.parseInt(String(bidIdParam), 10);
    if (!Number.isFinite(parsed)) {
      setError('Invalid bid id');
      setIsLoading(false);
      return;
    }

    // Clear previous bid state to avoid mixing between different edits.
    dispatch(resetBidState());
    dispatch(setBidId(parsed));
    dispatch(setBidStep(1));

    void (async () => {
      try {
        const res = await api.get(`/hermes-api/v1/project-requests/${bidIdParam}`);
        if (!res.success) throw new Error(res.message || 'Failed to load project request');

        const projectRequest = res.data as IProjectRequest;
        const mapped = mapProjectRequestToBidState(projectRequest);

        dispatch(setProjectInformation(mapped.projectInformation));
        dispatch(setTargetLanguages(mapped.targetLanguages));
        dispatch(setTimelineSettings(mapped.timelineSettings));
        dispatch(setFiles(mapped.files));
        dispatch(setPlaceholders(mapped.placeholders));
        dispatch(setBidId(mapped.bidId));
        dispatch(setBidSubject(mapped.bidSubject));
        dispatch(setManagingOrganization(mapped.managingOrganization));
        dispatch(setClientOrganization(mapped.clientOrganization));
      } catch (e) {
        console.error('[BidRequestEditPage] Failed to hydrate edit bid:', e);
        setError(e instanceof Error ? e.message : 'Failed to load bid');
      } finally {
        setIsLoading(false);
      }
    })();
  }, [bidIdParam, dispatch]);

  if (isLoading) {
    return (
      <Container padding='none' size='large' asChild pb='4'>
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Loading bid for edit...'
          state='info'
          size='small'
          disableAnimation
        />
      </Container>
    );
  }

  if (error || !StepComponent) {
    return (
      <Container padding='none' size='large' asChild pb='4'>
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Failed to load bid'
          description={error || 'Unknown error'}
          state='error'
          size='small'
          disableAnimation
        />
      </Container>
    );
  }

  return (
    <Container padding='none' size='large' asChild pb='4'>
      <motion.div
        key={steps[bidStep - 1].key}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <StepComponent />
      </motion.div>
    </Container>
  );
}
