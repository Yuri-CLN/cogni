'use client';

import { motion } from 'framer-motion';
// import { ComplianceStep } from '@/app/bid-request/_components/ComplianceStep';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { ProjectInformationStep } from '@/app/bid-request/_components/ProjectInformationStep';
import { SummaryStep } from '@/app/bid-request/_components/SummaryStep';
import { TimelineSettingsStep } from '@/app/bid-request/_components/TimelineSettingsStep';
import { TranslationConfigStep } from '@/app/bid-request/_components/TranslationConfigStep';
import { UploadFilesStep } from '@/app/bid-request/_components/UploadFilesStep';
import { Container } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidStep } from '@/store/selectors/bidSelectors';
import { resetBidState, setBidId, setBidStep } from '@/store/slices/bidSlice';

const steps = [
  { key: 'upload-files-step', component: UploadFilesStep },
  // { key: 'compliance-step', component: ComplianceStep },
  { key: 'translation-config-step', component: TranslationConfigStep },
  { key: 'timeline-setting-step', component: TimelineSettingsStep },
  { key: 'project-information-step', component: ProjectInformationStep },
  { key: 'summary-step', component: SummaryStep },
];

export default function BidRequestPage() {
  const dispatch = useAppDispatch();
  const bidStep = useAppSelector(selectBidStep);
  const StepComponent = steps[bidStep - 1]?.component;
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const bidIdParam = searchParams.get('bidId');
    const mode = searchParams.get('mode');
    const isEditMode = mode === 'edit' || searchParams.get('edit') === '1' || !!bidIdParam;

    // Backward-compat: old edit entry via query params.
    if (isEditMode && bidIdParam) {
      router.replace(`/bid-request/edit/${bidIdParam}`);
      return;
    }

    // Create-mode: always start clean.
    dispatch(resetBidState());
    dispatch(setBidId(null));
    dispatch(setBidStep(1));
  }, [dispatch, router, searchParams]);

  return (
    <Container
      padding='none'
      // align='left'
      size='large'
      asChild
      pb='4'
    >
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
