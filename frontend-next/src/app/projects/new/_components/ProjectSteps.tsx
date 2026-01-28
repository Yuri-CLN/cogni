'use client';

import { IconChecklist, IconFileText, IconLanguage } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { Card, Flex } from '@/components/ui';
import { ProjectStep } from './ProjectStep';

export type CreateProjectStepId = 1 | 2 | 3;

interface StepDefinition {
  id: CreateProjectStepId;
  title: string;
  description: string;
  icon: ReactNode;
}

const steps: StepDefinition[] = [
  { id: 1, title: 'Basic Info', description: 'Name & target language', icon: <IconFileText /> },
  { id: 2, title: 'Scale', description: 'Upload scale definition', icon: <IconLanguage /> },
  { id: 3, title: 'Demographics', description: 'Configure participant fields', icon: <IconChecklist /> },
];

export interface ProjectStepsProps {
  step: CreateProjectStepId;
  showIconsOnly?: boolean;
  isStepValid?: (stepId: CreateProjectStepId) => boolean;
  onStepChange?: (stepId: CreateProjectStepId) => void;
}

export const ProjectSteps = ({
  step,
  showIconsOnly = false,
  isStepValid,
  onStepChange,
}: ProjectStepsProps) => {
  const isValid = (id: CreateProjectStepId) => (isStepValid ? isStepValid(id) : true);

  const canJumpTo = (target: CreateProjectStepId) => {
    // Linear wizard behavior: can move back anytime,
    // can move forward only if current step is valid.
    if (target <= step) return true;
    return isValid(step);
  };

  return (
    <Card asChild variant='contained' color='secondary'>
      <Flex direction='row' wrap='nowrap' justify='center' className='project-create__steps' gap='1'>
        {steps.map((s, index) => {
          const isCurrent = s.id === step;
          const wasVisited = s.id < step;
          const showError = wasVisited && !isValid(s.id);

          return (
            <ProjectStep
              key={s.id}
              stepIndex={index + 1}
              {...s}
              status={isCurrent ? 'current' : wasVisited ? 'completed' : 'inactive'}
              showIconOnly={!isCurrent && showIconsOnly}
              isError={showError}
              onClick={() => {
                if (!onStepChange) return;
                if (!canJumpTo(s.id)) return;
                onStepChange(s.id);
              }}
            />
          );
        })}
      </Flex>
    </Card>
  );
};

