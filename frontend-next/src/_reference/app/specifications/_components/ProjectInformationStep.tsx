'use client';

import type { ChangeEvent } from 'react';
import { useEffect, useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StepsChangeButtons } from '@/app/bid-request/_components/StepsChangeButtons';
import { Card, TextArea, TextField } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidId, selectBidProjectInformation } from '@/store/selectors/bidSelectors';
import { setProjectInformation } from '@/store/slices/bidSlice';
import type { IProjectInformationDetails } from '@/types/bidTypes';

type ProjectFormValues = IProjectInformationDetails;

export const ProjectInformationStep = () => {
  const dispatch = useAppDispatch();
  const projectInformation = useAppSelector(selectBidProjectInformation);
  const bidId = useAppSelector(selectBidId);
  const lastResetValues = useRef<string>('');

  console.log('📋 ProjectInformationStep - Store data:', {
    project_name: projectInformation.project_name,
    project_description: projectInformation.project_description,
    bidId,
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
  } = useForm<ProjectFormValues>({
    defaultValues: {
      project_name: projectInformation.project_name ?? '',
      project_description: projectInformation.project_description ?? '',
      special_instructions: projectInformation.special_instructions ?? '',
      glossary_requirements: projectInformation.glossary_requirements ?? '',
      style_guide_requirements: projectInformation.style_guide_requirements ?? '',
    },
  });

  // Auto-save form data to store when it changes (only if different from store)
  const formData = watch();
  useEffect(() => {
    // Use a ref to track if we're in the middle of a reset to prevent loops
    const formDataKey = JSON.stringify(formData);
    const storeDataKey = JSON.stringify(projectInformation);

    if (formDataKey !== storeDataKey && formDataKey !== lastResetValues.current) {
      dispatch(setProjectInformation(formData));
    }
  }, [dispatch, formData, projectInformation]);

  // Reset form when projectInformation changes (e.g., when loading a bid for edit)
  useEffect(() => {
    // Create a unique key based on current values to prevent unnecessary resets
    const currentKey = JSON.stringify({
      name: projectInformation.project_name,
      desc: projectInformation.project_description,
      special: projectInformation.special_instructions,
      glossary: projectInformation.glossary_requirements,
      style: projectInformation.style_guide_requirements,
    });

    // Only reset if values have actually changed
    if (lastResetValues.current !== currentKey) {
      console.log('📋 Resetting form with:', {
        project_name: projectInformation.project_name,
        project_description: projectInformation.project_description,
      });

      reset({
        project_name: projectInformation.project_name ?? '',
        project_description: projectInformation.project_description ?? '',
        special_instructions: projectInformation.special_instructions ?? '',
        glossary_requirements: projectInformation.glossary_requirements ?? '',
        style_guide_requirements: projectInformation.style_guide_requirements ?? '',
      });

      lastResetValues.current = currentKey;
    }
  }, [
    projectInformation.project_name,
    projectInformation.project_description,
    projectInformation.special_instructions,
    projectInformation.glossary_requirements,
    projectInformation.style_guide_requirements,
    reset,
  ]);

  const handleTextareaResize = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    target.style.height = 'auto';
    const newHeight = Math.min(Math.max(target.scrollHeight, 60), 200);
    target.style.height = newHeight + 'px';
  };

  const onSubmit = (data: ProjectFormValues) => {
    dispatch(setProjectInformation(data));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit(onSubmit)(e);
      }}
    >
      <Card className='bid-request__card'>
        <h4 className='bid-request__card-heading'>Project Information</h4>

        <p className='bid-request__card-section-header'>Project Details</p>
        <div className='bid-request__row' style={{ rowGap: '8px' }}>
          <Controller
            name='project_name'
            control={control}
            rules={{ required: 'Project name is required' }}
            render={({ field }) => (
              <TextField
                {...field}
                variant='filled'
                size='small'
                placeholder='Enter project name'
                label='Project Name *'
                error={!!errors.project_name}
              />
            )}
          />
          <Controller
            name='project_description'
            control={control}
            render={({ field }) => (
              <TextArea
                {...field}
                variant='filled'
                size='small'
                placeholder='Describe the project scope and requirements'
                label='Project Description'
                style={{
                  width: '100%',
                  resize: 'vertical',
                  minHeight: '60px',
                  maxHeight: '200px',
                }}
                onInput={handleTextareaResize}
              />
            )}
          />
        </div>

        <p className='bid-request__card-section-header' style={{ marginTop: '12px' }}>
          Additional Information
        </p>
        <div className='bid-request__row' style={{ rowGap: '8px' }}>
          <Controller
            name='special_instructions'
            control={control}
            render={({ field }) => (
              <TextArea
                {...field}
                variant='filled'
                size='small'
                placeholder='Any special instructions or requirements for the translation project'
                style={{
                  width: '100%',
                  resize: 'vertical',
                  minHeight: '60px',
                  maxHeight: '200px',
                }}
                label='Special Instructions'
                onInput={handleTextareaResize}
              />
            )}
          />
          <Controller
            name='glossary_requirements'
            control={control}
            render={({ field }) => (
              <TextArea
                {...field}
                variant='filled'
                size='small'
                placeholder='Describe any specific glossary or terminology requirements'
                style={{
                  width: '100%',
                  resize: 'vertical',
                  minHeight: '60px',
                  maxHeight: '200px',
                }}
                label='Glossary Requirements'
                onInput={handleTextareaResize}
              />
            )}
          />
          <Controller
            name='style_guide_requirements'
            control={control}
            render={({ field }) => (
              <TextArea
                {...field}
                variant='filled'
                size='small'
                placeholder='Specify any style guide requirements or preferences'
                style={{
                  width: '100%',
                  resize: 'vertical',
                  minHeight: '60px',
                  maxHeight: '200px',
                }}
                label='Style Guide Requirements'
                onInput={handleTextareaResize}
              />
            )}
          />
        </div>
      </Card>
      <StepsChangeButtons
        isDisabled={!isValid}
        onSubmit={() => {
          void handleSubmit(onSubmit)();
        }}
      />
    </form>
  );
};
