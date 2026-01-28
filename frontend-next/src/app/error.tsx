'use client';

import { IconAlertTriangle } from '@tabler/icons-react';
import { EmptyContent, VisuallyHidden } from '@/components/ui';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error(_props: ErrorProps) {
  return (
    <EmptyContent
      withIconBox
      title='Internal Server Error'
      description={
        <>
          <VisuallyHidden>
            Something went wrong on our end. <br />
          </VisuallyHidden>
          Please try again or contact support if the problem persists.
        </>
      }
      icon={<IconAlertTriangle />}
      state='error'
      size='large'
    />
  );
}
