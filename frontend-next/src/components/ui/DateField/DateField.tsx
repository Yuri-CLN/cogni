'use client';

import clsx from 'clsx';
import React from 'react';
import {
  DateField as AriaDateField,
  type DateFieldProps as AriaDateFieldProps,
  DateInput as AriaDateInput,
  type DateInputProps as AriaDateInputProps,
  DateSegment as AriaDateSegment,
  type DateSegmentProps as AriaDateSegmentProps,
  type DateValue,
  I18nProvider,
  Label as AriaLabel,
} from 'react-aria-components';

import { HelpText } from '@/components/ui';

export type DateFieldSize = 'small' | 'medium' | 'large' | 'default';
export type DateFieldVariant = 'classic' | 'surface' | 'soft' | 'ghost' | 'outlined';
export type DateFieldColor = 'default' | 'primary' | 'secondary' | 'error';

export interface DateFieldProps<T extends DateValue>
  extends Omit<AriaDateFieldProps<T>, 'children' | 'isRequired' | 'isInvalid'> {
  label?: string;
  required?: boolean;
  helpText?: string;
  error?: boolean;
  errorMessage?: string;
  size?: DateFieldSize;
  variant?: DateFieldVariant;
  color?: DateFieldColor;
  /**
   * Locale used for formatting and calendar language.
   * Defaults to 'en-US' when not provided.
   */
  locale?: string;
  className?: string;
}

export function DateSegment(props: AriaDateSegmentProps) {
  return <AriaDateSegment {...props} className={clsx('datefield__segment', props.className)} />;
}

export function DateInput(props: Omit<AriaDateInputProps, 'children'>) {
  return (
    <AriaDateInput {...props} className={clsx('datefield__input', props.className)}>
      {(segment) => <DateSegment segment={segment} />}
    </AriaDateInput>
  );
}

export function DateField<T extends DateValue>({
  label,
  required,
  helpText,
  error,
  errorMessage,
  size = 'large',
  variant = 'outlined',
  color = 'default',
  locale,
  className,
  ...props
}: DateFieldProps<T>) {
  const helpTextId = React.useId();
  const showMessage = Boolean((error && errorMessage) || (!error && helpText));

  return (
    <I18nProvider locale={locale ?? 'en-US'}>
      <AriaDateField
        {...props}
        isRequired={required}
        isInvalid={error}
        aria-describedby={showMessage ? helpTextId : undefined}
        className={clsx(
          'datefield',
          `datefield_size--${size}`,
          `datefield_variant--${variant}`,
          `datefield_color--${error ? 'error' : color}`,
          className,
        )}
      >
        {label && (
          <AriaLabel className='label'>
            {label}
            {required && <span className='label__required'>*</span>}
          </AriaLabel>
        )}

        <DateInput />

        {showMessage && (
          <HelpText id={helpTextId} size={size} error={Boolean(error)}>
            {error ? errorMessage : helpText}
          </HelpText>
        )}
      </AriaDateField>
    </I18nProvider>
  );
}
