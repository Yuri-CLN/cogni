'use client';

import React from 'react';
import type { CalendarDate } from '@internationalized/date';

import { DateField, type DateFieldProps } from './DateField';
import { calendarDateToIsoDateString, isoDateStringToCalendarDate } from './isoAdapters';

export interface DateFieldIsoProps
  extends Omit<
    DateFieldProps<CalendarDate>,
    'value' | 'defaultValue' | 'onChange' | 'minValue' | 'maxValue'
  > {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  minValue?: string;
  maxValue?: string;
}

export function DateFieldIso({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  ...props
}: DateFieldIsoProps) {
  return (
    <DateField<CalendarDate>
      {...props}
      value={value !== undefined ? isoDateStringToCalendarDate(value) : undefined}
      defaultValue={
        defaultValue !== undefined ? isoDateStringToCalendarDate(defaultValue) : undefined
      }
      minValue={minValue ? isoDateStringToCalendarDate(minValue) : null}
      maxValue={maxValue ? isoDateStringToCalendarDate(maxValue) : null}
      onChange={(next) => onChange?.(calendarDateToIsoDateString(next))}
    />
  );
}
