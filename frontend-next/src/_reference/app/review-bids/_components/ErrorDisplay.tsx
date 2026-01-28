'use client';

import type { FC } from 'react';
import { Button, Card } from '@/components/ui';

interface ErrorDisplayProps {
  error?: string | null;
  onRetry: () => void;
}

export const ErrorDisplay: FC<ErrorDisplayProps> = ({ error, onRetry }) => {
  return (
    <Card className='review-bid-page__error-card'>
      <h3 className='review-bid-page__warning-title'>Project Not Ready</h3>
      <p className='review-bid-page__warning-message'>{error || 'Project request not found'}</p>
      <Button variant='classic' onClick={onRetry}>
        Refresh Page
      </Button>
    </Card>
  );
};
