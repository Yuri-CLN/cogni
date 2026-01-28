'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';

import { BasicInfoStep } from './_components/BasicInfoStep';
import { DemographicsStep } from './_components/DemographicsStep';
import { ProjectSteps } from './_components/ProjectSteps';
import { ScaleStep } from './_components/ScaleStep';
import { StepsChangeButtons } from './_components/StepsChangeButtons';
import { Card, CardHeader, Container } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { useCreateProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import type { CreateProjectInput, DemographicField } from '@/types/projects';

type Step = 1 | 2 | 3;

const steps = [
  { key: 'basic-info-step', component: BasicInfoStep },
  { key: 'scale-step', component: ScaleStep },
  { key: 'demographics-step', component: DemographicsStep },
];

interface BasicInfoFormValues {
  name: string;
  targetLanguage: string;
  targetLanguageLabel: string;
  expectedNumberOfParticipants: string;
  targetDate: string;
}

export default function CreateProjectPage() {
  const router = useRouter();
  const { nLocales } = useAppData();
  const createProjectMutation = useCreateProject();

  const [step, setStep] = useState<Step>(1);

  const [formData, setFormData] = useState<Partial<CreateProjectInput>>({
    name: '',
    targetLanguage: '',
    targetLanguageLabel: '',
    expectedNumberOfParticipants: undefined,
    targetDate: '',
    scale: null,
    demographicTemplate: 'custom',
    customDemographicFields: [],
  });

  const StepComponent = steps[step - 1]?.component;

  const isStepValid = (stepId: Step): boolean => {
    switch (stepId) {
      case 1:
        return !!formData.name && !!formData.targetLanguage;
      case 2:
        return true; // Optional
      case 3:
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.name || !formData.targetLanguage) {
        toast.error('Please fill in Cognitive Debrief Name and Target Language');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) setStep(3);
  };

  const handleBack = () => {
    if (step > 1) setStep((step - 1) as Step);
  };

  const findLanguageLabel = (value: string): string => {
    // CreateAssignmentLanguageSelect returns locale ID (string number) or locale code
    // Try to find locale by ID first, then by code/value
    const locale =
      nLocales.find((l) => {
        const id = typeof l.id === 'number' ? String(l.id) : l.id;
        return id === value;
      }) || nLocales.find((l) => l.value === value || l.code === value || l.id === value);

    if (locale) {
      return (
        (locale as any)?.label ||
        (locale as any)?.name ||
        (locale as any)?.rawName ||
        (locale as any)?.raw_name ||
        value
      );
    }

    // Fallback to value if locale not found
    return value;
  };

  // Helper function to convert locale ID to locale code for backend
  const getLocaleCodeFromId = (value: string): string => {
    // If value is already a locale code (contains '-'), return as is
    if (value.includes('-')) {
      return value;
    }

    // Try to find locale by ID and return its code
    const locale =
      nLocales.find((l) => {
        const id = typeof l.id === 'number' ? String(l.id) : l.id;
        return id === value;
      }) || nLocales.find((l) => l.value === value || l.code === value || l.id === value);

    if (locale) {
      return (locale as any)?.code || (locale as any)?.value || value;
    }

    return value;
  };

  const handleBasicInfoChange = useCallback((values: Partial<BasicInfoFormValues>) => {
    setFormData((prev) => {
      // Only update if values actually changed to prevent infinite loops
      const prevKey = JSON.stringify({
        name: prev.name,
        targetLanguage: prev.targetLanguage,
        targetLanguageLabel: prev.targetLanguageLabel,
        expectedNumberOfParticipants: prev.expectedNumberOfParticipants,
        targetDate: prev.targetDate,
      });
      const newKey = JSON.stringify(values);
      if (prevKey === newKey) {
        return prev;
      }
      // Convert expectedNumberOfParticipants from string to number
      const updatedValues: Partial<CreateProjectInput> = {
        ...values,
        expectedNumberOfParticipants:
          values.expectedNumberOfParticipants && values.expectedNumberOfParticipants !== ''
            ? parseInt(values.expectedNumberOfParticipants, 10)
            : undefined,
      };
      return {
        ...prev,
        ...updatedValues,
      };
    });
  }, []);

  const handleScaleChange = (scale: CreateProjectInput['scale']) => {
    setFormData((prev) => ({
      ...prev,
      scale,
    }));
  };

  const handleDemographicsChange = (fields: DemographicField[]) => {
    setFormData((prev) => ({
      ...prev,
      customDemographicFields: fields,
      demographicTemplate: 'custom',
    }));
  };

  const handleCreate = async () => {
    if (!formData.name || !formData.targetLanguage) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // Convert locale ID to locale code for backend compatibility
      const targetLanguageCode = getLocaleCodeFromId(formData.targetLanguage);
      const targetLanguageLabelValue =
        formData.targetLanguageLabel || findLanguageLabel(formData.targetLanguage);

      const project = await createProjectMutation.mutateAsync({
        name: formData.name,
        targetLanguage: targetLanguageCode,
        targetLanguageLabel: targetLanguageLabelValue,
        expectedNumberOfParticipants: formData.expectedNumberOfParticipants,
        targetDate: formData.targetDate || undefined,
        scale: formData.scale || null,
        demographicTemplate: formData.demographicTemplate || 'minimal',
        customDemographicFields: formData.customDemographicFields || [],
      });

      toast.success('Cognitive debrief created successfully');
      router.push(`/projects/${project.id}`);
    } catch (error) {
      toast.error('Failed to create cognitive debrief');
      console.error('Create error:', error);
    }
  };

  const getNextLabel = () => {
    if (step === 1) return 'Next: Upload scale';
    if (step === 2) return 'Next: Configure demographics';
    return 'Next';
  };

  return (
    // <Container padding='2xsmall' size='none' >
    <>
      <CardHeader
        divider
        disableNegativeMargins
        size='large'
        cardTitle='Create Cognitive Debrief'
        className='project-create__header'
        endSlot={
          <ProjectSteps
            step={step}
            showIconsOnly={false}
            isStepValid={isStepValid}
            onStepChange={(next) => setStep(next)}
          />
        }
      />

      {step === 1 && (
        <BasicInfoStep
          initialValues={{
            name: formData.name || '',
            targetLanguage: formData.targetLanguage || '',
            targetLanguageLabel: formData.targetLanguageLabel || '',
            expectedNumberOfParticipants: formData.expectedNumberOfParticipants?.toString() || '',
            targetDate: formData.targetDate || '',
          }}
          onValuesChange={handleBasicInfoChange}
          findLanguageLabel={findLanguageLabel}
          onNext={handleNext}
          onBack={handleBack}
          onSubmit={handleCreate}
          isDisabled={!isStepValid(step)}
          isSubmitting={createProjectMutation.isPending}
          nextLabel={getNextLabel()}
          currentStep={step}
          totalSteps={3}
        />
      )}

      {step === 2 && (
        <ScaleStep
          scale={formData.scale || null}
          onScaleChange={handleScaleChange}
          onSkip={() => setStep(3)}
          onNext={handleNext}
          onBack={handleBack}
          onSubmit={handleCreate}
          isDisabled={!isStepValid(step)}
          isSubmitting={createProjectMutation.isPending}
          nextLabel={getNextLabel()}
          currentStep={step}
          totalSteps={3}
        />
      )}

      {step === 3 && (
        <Container padding='none' size='none'>
          <DemographicsStep
            customDemographicFields={formData.customDemographicFields || []}
            onDemographicsChange={handleDemographicsChange}
            onNext={handleNext}
            onBack={handleBack}
            onSubmit={handleCreate}
            isDisabled={!isStepValid(step)}
            isSubmitting={createProjectMutation.isPending}
            nextLabel={getNextLabel()}
            currentStep={step}
            totalSteps={3}
          />
        </Container>
      )}
    </>
  );
}
