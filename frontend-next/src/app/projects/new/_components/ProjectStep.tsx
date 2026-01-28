'use client';

import clsx from 'clsx';
import type { FC, ReactNode } from 'react';
import { Avatar, Card, ListItem, VisuallyHidden } from '@/components/ui';

export type ProjectStepStatus = 'completed' | 'current' | 'inactive';

export interface ProjectStepProps {
  id: number | string;
  title: string;
  description: string;
  icon: ReactNode;
  status?: ProjectStepStatus;
  showIconOnly?: boolean;
  isError?: boolean;
  onClick?: () => void;
  stepIndex?: number;
}

export const ProjectStep: FC<ProjectStepProps> = ({
  title,
  description,
  icon,
  status,
  showIconOnly = false,
  isError = false,
  onClick,
  stepIndex,
}: ProjectStepProps) => {
  const isInactive = status === 'inactive';
  const isCurrent = status === 'current';

  // Show text only for active step (matches reference stepper behavior)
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
        className={clsx('project-create__step', {
          'project-create__step--current': isCurrent,
          'project-create__step--inactive': isInactive,
          'project-create__step--error': isError,
        })}
        title={!shouldShowText ? title : undefined}
        onClick={onClick}
        startIcon={
          <div className='project-create__step-icon'>
            <Avatar size='xsmall' variant={isCurrent ? 'contained' : 'surface'} color='secondary'>
              {stepIndex}
            </Avatar>
            <VisuallyHidden>{icon}</VisuallyHidden>
          </div>
        }
        secondary={shouldShowText ? description : null}
        endIcon={status === 'current' && <div className='project-create__step-indicator' />}
      />
    </Card>
  );
};

