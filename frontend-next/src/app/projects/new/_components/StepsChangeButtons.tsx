import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import type { FC } from 'react';
import { Button, CardFooter } from '@/components/ui';

interface StepsChangeButtonsProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onBack: () => void;
  onSubmit: () => void;
  isDisabled: boolean;
  isSubmitting?: boolean;
  nextLabel?: string;
}

export const StepsChangeButtons: FC<StepsChangeButtonsProps> = ({
  currentStep,
  totalSteps,
  onNext,
  onBack,
  onSubmit,
  isDisabled,
  isSubmitting = false,
  nextLabel,
}) => {
  const router = useRouter();
  const isLastStep = currentStep === totalSteps;
  const isFirstStep = currentStep === 1;

  const handleBackClick = () => {
    if (isFirstStep) {
      router.push('/projects');
    } else {
      onBack();
    }
  };

  const handleNextClick = () => {
    if (isLastStep) {
      onSubmit();
    } else {
      onNext();
    }
  };

  return (
    <CardFooter
      className='project-create__step-change-buttons-wrapper'
      style={{
        position: 'sticky',
        bottom: 1,
        marginLeft: 1,
        marginRight: 1,
        backgroundColor: 'var(--color-panel)',
        borderTop: '1px solid var(--gray-6)',
        padding: 'var(--space-4)',
        marginTop: 'auto',
        zIndex: 10,
        // marginLeft: 'calc(var(--card-padding) * -2)',
        // marginRight: 'calc(var(--card-padding) * -2)'
      }}
    >
      <Button
        variant='outlined'
        startIcon={<IconArrowLeft size={16} />}
        onClick={handleBackClick}
      >
        {isFirstStep ? 'Cancel' : 'Back'}
      </Button>

      {isLastStep ? (
        <Button
          variant='contained'
          color='success'
          onClick={handleNextClick}
          disabled={isDisabled || isSubmitting}
          className='project-create__step-change-button project-create__step-change-button--submit'
        >
          {isSubmitting ? 'Creating...' : 'Create Cognitive Debrief'}
        </Button>
      ) : (
        <Button
          variant='contained'
          onClick={handleNextClick}
          endIcon={<IconArrowRight size={16} />}
          disabled={isDisabled}
          className='project-create__step-change-button project-create__step-change-button--next'
        >
          {nextLabel || 'Next'}
        </Button>
      )}
    </CardFooter>
  );
};
