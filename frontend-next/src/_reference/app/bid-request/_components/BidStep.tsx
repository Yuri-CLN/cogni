import clsx from 'clsx';
import type { FC, ReactNode } from 'react';
import { Avatar, Card, ListItem, VisuallyHidden } from '@/components/ui';

interface IBidStepProps {
  id: number | string;
  title: string;
  description: string;
  icon: ReactNode;
  status?: 'completed' | 'current' | 'inactive';
  showIconOnly?: boolean;
  isError?: boolean;
  onClick?: () => void;
  stepIndex?: number;
}

export const BidStep: FC<IBidStepProps> = ({
  title,
  description,
  icon,
  status,
  showIconOnly = false,
  isError = false,
  onClick,
  stepIndex,
}: IBidStepProps) => {
  const isInactive = status === 'inactive';
  const isCurrent = status === 'current';

  // Simple rule: show text only for active step
  const shouldShowText = !showIconOnly && isCurrent;

  return (
    <Card
      size='xsmall'
      asChild
      variant={isCurrent ? 'surface' : 'contained'}
      color={isCurrent ? 'secondary' : 'default'}
    >
      <ListItem
        size='3xsmall'
        selected={isCurrent}
        disabled={isInactive}
        disableHoverEffect={isInactive}
        className={clsx('bid-request__step', {
          'bid-request__step--current': isCurrent,
          'bid-request__step--inactive': isInactive,
          'bid-request__step--error': isError,
        })}
        title={!shouldShowText ? title : undefined}
        onClick={onClick}
        startIcon={
          <div className='bid-request__step-icon'>
            {' '}
            <Avatar size='xsmall' variant={isCurrent ? 'contained' : 'surface'} color='secondary'>
              {stepIndex}
            </Avatar>
            <VisuallyHidden>{icon}</VisuallyHidden>
          </div>
        }
        // primary={shouldShowText ? title : null}
        secondary={shouldShowText ? description : null}
        endIcon={status === 'current' && <div className='bid-request__step-indicator' />}
      />
    </Card>
  );
};
