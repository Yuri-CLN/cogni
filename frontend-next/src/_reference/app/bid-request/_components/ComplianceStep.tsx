'use client';

import { Controller, useForm } from 'react-hook-form';
import { Button, Card, Checkbox, Select, TextField } from '@/components/ui';

interface ComplianceFormValues {
  iso1700: boolean;
  iso13485: boolean;
  gxp: boolean;
  hiipaa: boolean;
  gdpr: boolean;
  translatedThroughAthena: boolean;
  machineTranslationPolicy: string;
  dataResidency: string;
  containsPII: boolean;
}

export const ComplianceStep = () => {
  const { control, handleSubmit } = useForm<ComplianceFormValues>({
    defaultValues: {
      iso1700: true,
      iso13485: false,
      gxp: false,
      hiipaa: false,
      gdpr: true,
      translatedThroughAthena: true,
      machineTranslationPolicy: '',
      dataResidency: 'US',
      containsPII: false,
    },
  });

  const onSubmit = (data: ComplianceFormValues) => {
    console.log('Compliance form submit:', data);
  };

  return (
    <Card className='bid-request__card'>
      <h4 className='bid-request__card-heading'>Compliance & Security</h4>
      <p className='bid-request__card-description'>
        Configure compliance requirements and security settings for your project
      </p>

      <p className='bid-request__card-section-header'>Compliance Requirements</p>
      <div className='bid-request__row bid-request__row--half'>
        <Controller
          name='iso1700'
          control={control}
          render={({ field }) => (
            <Checkbox
              label='ISO 1700'
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          name='iso13485'
          control={control}
          render={({ field }) => (
            <Checkbox
              label='ISO 13485'
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          name='gxp'
          control={control}
          render={({ field }) => (
            <Checkbox
              label='GxP'
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          name='hiipaa'
          control={control}
          render={({ field }) => (
            <Checkbox
              label='HIIPAA'
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          name='gdpr'
          control={control}
          render={({ field }) => (
            <Checkbox
              label='GDPR'
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          name='translatedThroughAthena'
          control={control}
          render={({ field }) => (
            <Checkbox
              label='Translated Through Athena'
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
              disabled
            />
          )}
        />
      </div>

      <p className='bid-request__card-section-header'>Confidentiality & Security</p>
      <div className='bid-request__row bid-request__row--half'>
        <Controller
          name='machineTranslationPolicy'
          control={control}
          render={({ field }) => (
            <TextField
              label='Machine Translation Policy *'
              size='small'
              variant='contained'
              {...field}
            />
          )}
        />
        <Controller
          name='dataResidency'
          control={control}
          render={({ field }) => (
            <Select
              label='Data Residency *'
              options={[
                { value: 'US', label: 'US' },
                { value: 'EU', label: 'EU' },
                { value: 'UK', label: 'UK' },
                { value: 'CUSTOM', label: 'Custom' },
                { value: 'NoRestriction', label: 'No Restriction' },
              ]}
              placeholder='Select data residency'
              size='small'
              variant='contained'
              value={field.value}
              onValueChange={field.onChange}
              className='bid-request__select'
              // onBlur={field.onBlur}
              // name={field.name}
              helpText='Select your preferred data residency'
            />
          )}
        />
      </div>

      <div className='bid-request__row'>
        <Controller
          name='containsPII'
          control={control}
          render={({ field }) => (
            <Checkbox
              label='Contains PII/HII'
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </div>

      <Button type='button' onClick={() => void handleSubmit(onSubmit)()} className='mt-4'>
        Submit
      </Button>
    </Card>
  );
};
