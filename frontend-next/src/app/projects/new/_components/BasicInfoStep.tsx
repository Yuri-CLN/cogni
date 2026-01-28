'use client';

import { useEffect, useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, Container, Flex, Grid, TextField } from '@/components/ui';
import { CreateAssignmentLanguageSelect } from '@/components/Features/CreateAssignmentModal/_components/CreateAssignmentLanguageSelect';
import { StepsChangeButtons } from './StepsChangeButtons';

interface BasicInfoFormValues {
  name: string;
  targetLanguage: string;
  targetLanguageLabel: string;
  expectedNumberOfParticipants: string;
  targetDate: string;
}

interface BasicInfoStepProps {
  initialValues?: Partial<BasicInfoFormValues>;
  onValuesChange: (values: Partial<BasicInfoFormValues>) => void;
  findLanguageLabel: (value: string) => string;
  onNext: () => void;
  onBack: () => void;
  onSubmit: () => void;
  isDisabled: boolean;
  isSubmitting?: boolean;
  nextLabel?: string;
  currentStep: number;
  totalSteps: number;
}

export const BasicInfoStep = ({
  initialValues,
  onValuesChange,
  findLanguageLabel,
  onNext,
  onBack,
  onSubmit,
  isDisabled,
  isSubmitting,
  nextLabel,
  currentStep,
  totalSteps,
}: BasicInfoStepProps) => {
  const {
    control,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<BasicInfoFormValues>({
    defaultValues: {
      name: initialValues?.name || '',
      targetLanguage: initialValues?.targetLanguage || '',
      targetLanguageLabel: initialValues?.targetLanguageLabel || '',
      expectedNumberOfParticipants: initialValues?.expectedNumberOfParticipants || '',
      targetDate: initialValues?.targetDate || '',
    },
  });

  const formValues = watch();
  const lastInitialValuesRef = useRef<string>('');
  const lastFormValuesRef = useRef<string>('');
  const isInitialMountRef = useRef(true);
  const onValuesChangeRef = useRef(onValuesChange);

  // Keep ref updated
  useEffect(() => {
    onValuesChangeRef.current = onValuesChange;
  }, [onValuesChange]);

  // Sync form when initialValues change (e.g., when navigating back to this step)
  useEffect(() => {
    const currentKey = JSON.stringify(initialValues);
    if (currentKey !== lastInitialValuesRef.current) {
      reset({
        name: initialValues?.name || '',
        targetLanguage: initialValues?.targetLanguage || '',
        targetLanguageLabel: initialValues?.targetLanguageLabel || '',
        expectedNumberOfParticipants: initialValues?.expectedNumberOfParticipants || '',
        targetDate: initialValues?.targetDate || '',
      });
      lastInitialValuesRef.current = currentKey;
      lastFormValuesRef.current = currentKey; // Sync both refs
      isInitialMountRef.current = false;
    }
  }, [initialValues, reset]);

  // Auto-save form data when it changes (but not on initial mount or when syncing from initialValues)
  useEffect(() => {
    // Skip on initial mount
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }

    const formKey = JSON.stringify(formValues);
    const initialKey = JSON.stringify(initialValues);

    // Only update if form values changed and they're different from initial values
    if (formKey !== lastFormValuesRef.current && formKey !== initialKey) {
      onValuesChangeRef.current(formValues);
      lastFormValuesRef.current = formKey;
    }
  }, [formValues, initialValues]);

  const handleSubmit = () => {
    onValuesChange(formValues);
  };

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        style={{ display: 'flex', flexDirection: 'column', minHeight: 0, display: 'contents' }}
      >
        <Container size='medium'>
          <Card
            className='project-create__card'
            style={{ flex: '0 1 auto' }}
            mb='4'
            variant='contained'
            color='secondary'
          >
            <CardHeader cardTitle='Basic Info' description='Cognitive debrief name & target language' />

            <CardContent>
              <Grid columns='2' gap='6'>
                <Controller
                  name='name'
                  control={control}
                  rules={{ required: 'Cognitive debrief name is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label='Cognitive Debrief Name'
                      variant='surface'
                      required
                      placeholder='UPDRS Part II Ukrainian Validation'
                      error={!!errors.name}
                    />
                  )}
                />

                <Controller
                  name='targetLanguage'
                  control={control}
                  rules={{ required: 'Target language is required' }}
                  render={({ field }) => (
                    <CreateAssignmentLanguageSelect
                      label='Target Language'
                      required
                      size='large'
                      variant='surface'
                      placeholder='Select locale'
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        // Update targetLanguageLabel in form state
                        // The useEffect will sync it to parent
                        const label = findLanguageLabel(value);
                        setValue('targetLanguageLabel', label, { shouldValidate: false });
                      }}
                    />
                  )}
                />

                <Controller
                  name='expectedNumberOfParticipants'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      variant='surface'
                      type='number'
                      label='Expected # of Participants'
                      helpText='Optional'
                      placeholder='e.g. 20'
                      min={1}
                    />
                  )}
                />

                <Controller
                  name='targetDate'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      variant='surface'
                      type='date'
                      label='Target Completion Date'
                      helpText='Optional'
                    />
                  )}
                />
              </Grid>
            </CardContent>
          </Card>
        </Container>
        <Flex flexGrow='1' minHeight='50px'></Flex>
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
    </>
  );
};
