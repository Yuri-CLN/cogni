'use client';

import { IconSettings2 } from '@tabler/icons-react';
import { type FC, type JSX } from 'react';
import {
  Controller,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldValues,
  type UseFormStateReturn,
} from 'react-hook-form';
import { MethodologyCheckboxItem } from './_components/MethodologyCheckboxItem';
import { MethodologyCounterItem } from './_components/MethodologyCounterItem';
import {
  getComponentDisabledState,
  getComponentValue,
  getMinValue,
  updateBooleanComponent,
  updateCountableComponent,
  updateCustomSteps,
} from './_components/methodologyHelpers';
import type {
  CustomMethodologyComponents,
  FileUploadMethodologyProps,
  TranslationMethodology,
} from './types';
import {
  Card,
  CardContent,
  CardHeader,
  Flex,
  Grid,
  MethodologySelect,
  Separator,
  Text,
  TextArea,
} from '@/components/ui';
import { isCustomMethodology, METHODOLOGIES, METHODOLOGY_COMPONENTS } from '@/config/common';

export const FileUploadMethodology: FC<FileUploadMethodologyProps> = ({
  arrayName,
  index,
  control,
}) => {
  const renderController = (
    name: string,
    render: ({
      field,
      fieldState,
      formState,
    }: {
      field: ControllerRenderProps<FieldValues, string>;
      fieldState: ControllerFieldState;
      formState: UseFormStateReturn<FieldValues>;
    }) => JSX.Element,
  ) => (
    <Controller
      name={name}
      control={control}
      render={(params) => {
        void params.fieldState;
        void params.formState;
        return render(params);
      }}
    />
  );

  return (
    <Flex direction='column' gap='3' width='100%'>
      {renderController(`${arrayName}.${index}.translation_methodology`, ({ field }) => {
        const fieldValue: TranslationMethodology | undefined = field.value as unknown as
          | TranslationMethodology
          | undefined;
        const selectedMethodology = fieldValue?.code ?? 'methodology_basic';
        const showCustomComponents = isCustomMethodology(selectedMethodology);

        return (
          <Flex direction='column' gap='3' width='100%'>
            <MethodologySelect
              data-testid={`translation-methodology-${index}`}
              label='Translation Methodology'
              required
              size='medium'
              variant='surface'
              value={selectedMethodology}
              displayMode='text'
              showComponents={true}
              customComponents={fieldValue?.customComponents}
              // showTasksSchema={true}
              onValueChange={(value) => {
                const methodology = METHODOLOGIES.find((m) => m.value === value);
                if (methodology) {
                  const updatedField: TranslationMethodology = {
                    code: methodology.value,
                    name: methodology.label,
                  };

                  // Add custom components if custom methodology is selected
                  if (isCustomMethodology(value)) {
                    updatedField.customComponents = {
                      forward: 1, // Always at least 1
                      backwards: 0,
                      review: false,
                      reconciliation: false,
                      resolution: false,
                      certificate: false,
                      customSteps: '', // Text field for custom steps
                    };
                  }

                  field.onChange(updatedField as unknown);
                }
              }}
              className='bid-request__select'
            />

            {showCustomComponents && (
              <Card
                variant='classic'
                color='info'
                size='xsmall'
                disablePadding
                mt='1'
                disableNegativeMargins
              >
                <CardHeader
                  align='center'
                  startSlot={<IconSettings2 size={20} />}
                  size='small'
                  cardTitle='Custom Methodology Components'
                  pb='0'
                  divider
                />
                <CardContent>
                  <Flex direction='column' gap='3'>
                    {/* Row 1: Forward Translation + Reconciliation */}
                    <Grid columns='2' gap='7'>
                      {['forward', 'reconciliation'].map((componentValue) => {
                        const component = METHODOLOGY_COMPONENTS.find(
                          (c) => c.value === componentValue,
                        );
                        if (!component) return null;

                        const currentComponents: CustomMethodologyComponents =
                          fieldValue?.customComponents || ({} as CustomMethodologyComponents);
                        const isCountable =
                          component.value === 'forward' || component.value === 'backwards';

                        if (isCountable) {
                          const currentValue = getComponentValue(
                            component,
                            currentComponents,
                          ) as number;
                          const minValue = getMinValue(component.value);

                          return (
                            <MethodologyCounterItem
                              key={component.value}
                              component={component}
                              value={currentValue}
                              min={minValue}
                              onChange={(newValue) => {
                                const updatedValue = updateCountableComponent(
                                  component.value,
                                  newValue,
                                  currentComponents,
                                  fieldValue,
                                );
                                field.onChange(updatedValue as unknown);
                              }}
                            />
                          );
                        }

                        const currentValue = getComponentValue(
                          component,
                          currentComponents,
                        ) as boolean;
                        const { isDisabled, disabledMessage } = getComponentDisabledState(
                          component.value,
                          currentComponents,
                        );

                        return (
                          <MethodologyCheckboxItem
                            key={component.value}
                            label={component.label}
                            description={component.description}
                            checked={currentValue}
                            disabled={isDisabled}
                            disabledMessage={disabledMessage}
                            onCheckedChange={(checked) => {
                              const updatedValue = updateBooleanComponent(
                                component.value,
                                checked,
                                currentComponents,
                                fieldValue,
                              );
                              field.onChange(updatedValue as unknown);
                            }}
                          />
                        );
                      })}
                    </Grid>

                    {/* Row 2: Backwards Translation + Backwards Resolution */}
                    <Grid columns='2' gap='7'>
                      {['backwards', 'resolution'].map((componentValue) => {
                        const component = METHODOLOGY_COMPONENTS.find(
                          (c) => c.value === componentValue,
                        );
                        if (!component) return null;

                        const currentComponents: CustomMethodologyComponents =
                          fieldValue?.customComponents || ({} as CustomMethodologyComponents);
                        const isCountable =
                          component.value === 'forward' || component.value === 'backwards';

                        if (isCountable) {
                          const currentValue = getComponentValue(
                            component,
                            currentComponents,
                          ) as number;
                          const minValue = getMinValue(component.value);

                          return (
                            <MethodologyCounterItem
                              key={component.value}
                              component={component}
                              value={currentValue}
                              min={minValue}
                              onChange={(newValue) => {
                                const updatedValue = updateCountableComponent(
                                  component.value,
                                  newValue,
                                  currentComponents,
                                  fieldValue,
                                );
                                field.onChange(updatedValue as unknown);
                              }}
                            />
                          );
                        }

                        const currentValue = getComponentValue(
                          component,
                          currentComponents,
                        ) as boolean;
                        const { isDisabled, disabledMessage } = getComponentDisabledState(
                          component.value,
                          currentComponents,
                        );

                        return (
                          <MethodologyCheckboxItem
                            key={component.value}
                            label={component.label}
                            description={component.description}
                            checked={currentValue}
                            disabled={isDisabled}
                            disabledMessage={disabledMessage}
                            onCheckedChange={(checked) => {
                              const updatedValue = updateBooleanComponent(
                                component.value,
                                checked,
                                currentComponents,
                                fieldValue,
                              );
                              field.onChange(updatedValue as unknown);
                            }}
                          />
                        );
                      })}
                    </Grid>

                    {/* Row 3: Review + Certificate */}
                    <Grid columns='2' gap='7'>
                      {['review', 'certificate'].map((componentValue) => {
                        const component = METHODOLOGY_COMPONENTS.find(
                          (c) => c.value === componentValue,
                        );
                        if (!component) return null;

                        const currentComponents: CustomMethodologyComponents =
                          fieldValue?.customComponents || ({} as CustomMethodologyComponents);
                        const currentValue = getComponentValue(
                          component,
                          currentComponents,
                        ) as boolean;

                        return (
                          <MethodologyCheckboxItem
                            key={component.value}
                            label={component.label}
                            description={component.description}
                            checked={currentValue}
                            onCheckedChange={(checked) => {
                              const updatedValue = updateBooleanComponent(
                                component.value,
                                checked,
                                currentComponents,
                                fieldValue,
                              );
                              field.onChange(updatedValue as unknown);
                            }}
                          />
                        );
                      })}
                    </Grid>

                    {/* Custom Steps Text Field */}
                    <Separator />
                    <Flex direction='column'>
                      <Text size='2xsmall' weight='medium'>
                        Additional Custom Steps
                      </Text>
                      <Text size='3xsmall'>
                        Describe any additional custom steps applied (e.g., data transformation,
                        special formatting, etc.)
                      </Text>
                      <TextArea
                        style={{ marginTop: 'var(--space-2)', resize: 'vertical' }}
                        placeholder='Enter custom steps description...'
                        value={fieldValue?.customComponents?.customSteps || ''}
                        onChange={(e) => {
                          const currentComponents: CustomMethodologyComponents =
                            fieldValue?.customComponents || ({} as CustomMethodologyComponents);
                          const updatedValue = updateCustomSteps(
                            e.target.value,
                            currentComponents,
                            fieldValue,
                          );
                          field.onChange(updatedValue as unknown);
                        }}
                        rows={3}
                        // size='small'
                        variant='outlined'
                      />
                    </Flex>
                  </Flex>
                </CardContent>
              </Card>
            )}
          </Flex>
        );
      })}
    </Flex>
  );
};
