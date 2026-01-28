'use client';

import DemographicsBuilder from '@/components/survey/DemographicsBuilder';
import { Box, Card, CardContent, CardHeader, Flex, Text } from '@/components/ui';
import type { DemographicField } from '@/types/projects';
import { StepsChangeButtons } from './StepsChangeButtons';

interface DemographicsStepProps {
  customDemographicFields: DemographicField[];
  onDemographicsChange: (fields: DemographicField[]) => void;
  onNext: () => void;
  onBack: () => void;
  onSubmit: () => void;
  isDisabled: boolean;
  isSubmitting?: boolean;
  nextLabel?: string;
  currentStep: number;
  totalSteps: number;
}

export const DemographicsStep = ({
  customDemographicFields,
  onDemographicsChange,
  onNext,
  onBack,
  onSubmit,
  isDisabled,
  isSubmitting,
  nextLabel,
  currentStep,
  totalSteps,
}: DemographicsStepProps) => {
  const handleSubmit = () => {
    // Form submission handled by parent
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}
    >
      <Card
        className='project-create__card'
        style={{ flex: '0 1 auto' }}
        isPanel
        disablePadding
        size='none'
        disableNegativeMargins
      >
        <CardHeader
          style={{
            padding: 'var(--space-1) var(--space-4)',
            // '--card-padding': 'var(--space-4)',
          }}
          cardTitle='Participant Demographics Configuration'
          description='Use the form builder below to create custom demographic fields for participants. Add questions like age, sex, education level, and any other relevant information.'
        />
        <Box mb='4' />

        <DemographicsBuilder
          value={customDemographicFields || []}
          onChange={onDemographicsChange}
          height='500px'
        />
      </Card>
      <StepsChangeButtons
        currentStep={currentStep}
        totalSteps={totalSteps}
        onNext={onNext}
        onBack={onBack}
        onSubmit={onSubmit}
        isDisabled={isDisabled}
        isSubmitting={isSubmitting}
        nextLabel={nextLabel}
      />
    </form>
  );
};
