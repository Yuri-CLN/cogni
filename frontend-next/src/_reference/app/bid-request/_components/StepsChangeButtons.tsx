import { IconArrowLeft, IconArrowRight, IconSend } from '@tabler/icons-react';
import { type FC } from 'react';
import { Button, CardFooter } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidState, selectBidStep } from '@/store/selectors/bidSelectors';
import { setBidStep } from '@/store/slices/bidSlice';

interface IStepsChangeButtonsProps {
  onSubmit: () => void;
  isDisabled: boolean;
  isSubmitting?: boolean;
}

export const StepsChangeButtons: FC<IStepsChangeButtonsProps> = ({
  onSubmit,
  isDisabled,
  isSubmitting = false,
}) => {
  const dispatch = useAppDispatch();
  const bidStep = useAppSelector(selectBidStep);
  const { bidsCount } = useAppSelector(selectBidState);
  const isLastStep = bidStep === bidsCount;

  const onNextClick = () => {
    onSubmit();
    dispatch(setBidStep(Math.min(bidStep + 1, bidsCount)));
  };
  const onPrevClick = () => {
    onSubmit();
    dispatch(setBidStep(Math.max(bidStep - 1, 1)));
  };

  const handleSubmit = () => {
    if (isLastStep) {
      onSubmit();
    } else {
      onNextClick();
    }
  };

  return (
    <CardFooter className='bid-request__step-change-buttons-wrapper'>
      <Button
        variant='contained'
        startIcon={<IconArrowLeft />}
        onClick={onPrevClick}
        disabled={bidStep <= 1}
        // className='bid-request__step-change-button '
      >
        Previous
      </Button>
      {isLastStep ? (
        <Button
          variant='contained'
          color='success'
          onClick={handleSubmit}
          startIcon={<IconSend />}
          disabled={isDisabled || isSubmitting}
          className='bid-request__step-change-button bid-request__step-change-button--submit'
        >
          Submit Request
        </Button>
      ) : (
        <Button
          variant='contained'
          onClick={onNextClick}
          endIcon={<IconArrowRight />}
          type='submit'
          disabled={bidStep >= bidsCount || isDisabled}
          className='bid-request__step-change-button bid-request__step-change-button--next'
        >
          Next
        </Button>
      )}
    </CardFooter>
  );
};
