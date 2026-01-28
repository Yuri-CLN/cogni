'use client';

import { IconCircleCheck, IconCircleX } from '@tabler/icons-react';
import type { useBidSubmission } from '@/app/bid-request/_hooks/useBidSubmission';
import { Button, Card, CardContent, EmptyContent, Spinner } from '@/components/ui';

type SubmissionResult = ReturnType<typeof useBidSubmission>['submissionResult'];

interface SummarySubmissionStateProps {
  isSubmitting: boolean;
  submissionResult: SubmissionResult;
  onRetry: () => void;
}

export const SummarySubmissionState = ({
  isSubmitting,
  submissionResult,
  onRetry,
}: SummarySubmissionStateProps) => {
  return (
    <Card>
      <CardContent>
        {isSubmitting ? (
          <EmptyContent
            withIconBox
            icon={<Spinner />}
            size='medium'
            title='Submitting Request...'
            description='Creating project and uploading files'
          />
        ) : submissionResult?.success ? (
          <EmptyContent
            icon={<IconCircleCheck />}
            withIconBox
            size='medium'
            state='success'
            title='Success!'
            description={submissionResult.message}
          />
        ) : (
          <EmptyContent
            icon={<IconCircleX />}
            title='Error submitting request'
            size='medium'
            withIconBox
            state='error'
            description={submissionResult?.message || 'Something went wrong'}
          >
            <Button
              variant='outlined'
              color='default'
              size='small'
              onClick={() => {
                void onRetry();
              }}
            >
              Retry
            </Button>
          </EmptyContent>
        )}
      </CardContent>
    </Card>
  );
};
