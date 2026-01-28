import {
  IconCalendar,
  IconFileText,
  IconLanguage,
  IconNotebook,
  IconUpload,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { BidStep } from '@/app/bid-request/_components/BidStep';
import { Card, Flex } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectBidFiles,
  selectBidId,
  selectBidPlaceholders,
  selectBidProjectInformation,
  selectBidStep,
  selectBidTargetLanguages,
} from '@/store/selectors/bidSelectors';
import { setBidStep } from '@/store/slices/bidSlice';

interface IBidStep {
  id: number;
  title: string;
  icon: ReactNode;
  description: string;
}

const bidSteps: IBidStep[] = [
  {
    id: 1,
    title: 'Documents',
    icon: <IconUpload />,
    description: 'Upload & configure files',
  },
  // {
  //   id: 2,
  //   title: 'Compliance',
  //   icon: <Shield size={20}/>,
  //   description: 'Requirements & security'
  // },
  {
    id: 2,
    title: 'Translation Config',
    icon: <IconLanguage />,
    description: 'Languages & references',
  },
  {
    id: 3,
    title: 'Timeline & Deliverables',
    icon: <IconCalendar />,
    description: 'Project schedule & outputs',
  },
  {
    id: 4,
    title: 'Project Information',
    icon: <IconFileText />,
    description: 'Progect details & additional info',
  },
  {
    id: 5,
    title: 'Request summary',
    icon: <IconNotebook />,
    description: 'Review & generate JSON',
  },
];

interface BidStepsProps {
  showIconsOnly?: boolean;
}

export const BidSteps = ({ showIconsOnly = false }: BidStepsProps) => {
  const dispatch = useAppDispatch();
  const bidStep = useAppSelector(selectBidStep);
  const bidId = useAppSelector(selectBidId);
  const files = useAppSelector(selectBidFiles);
  const placeholders = useAppSelector(selectBidPlaceholders);
  const targetLanguages = useAppSelector(selectBidTargetLanguages);
  const projectInformation = useAppSelector(selectBidProjectInformation);

  const isStepValid = (stepId: number): boolean => {
    switch (stepId) {
      case 1: // Documents
        return files.length > 0 || placeholders.length > 0;
      case 2: // Translation Config
        return targetLanguages.length > 0;
      case 3: // Timeline
        return true; // Optional
      case 4: // Project Information
        return !!projectInformation.project_name;
      case 5: // Summary
        return true; // Always valid
      default:
        return true;
    }
  };

  const handleStepClick = (stepId: number) => {
    const isEditMode = bidId !== null;

    // In edit mode allow jumping to any step (useful for quick updates/review),
    // otherwise keep the "linear wizard" behavior.
    if (isEditMode || isStepValid(bidStep)) {
      dispatch(setBidStep(stepId));
    }
  };

  return (
    <Card asChild variant='contained' color='secondary'>
      <Flex direction='row' className='bid-request__steps' gap='1'>
        {bidSteps.map((step, index) => {
          const isEditMode = bidId !== null;
          const isCurrent = step.id === bidStep;
          const isValid = isStepValid(step.id);
          const wasVisited = step.id < bidStep;
          const showError = wasVisited && !isValid;

          return (
            <BidStep
              stepIndex={index + 1}
              key={step.id}
              {...step}
              status={isCurrent ? 'current' : isEditMode ? 'completed' : 'inactive'}
              showIconOnly={!isCurrent && showIconsOnly}
              isError={showError}
              onClick={() => handleStepClick(step.id)}
            />
          );
        })}
      </Flex>
    </Card>
  );
};
