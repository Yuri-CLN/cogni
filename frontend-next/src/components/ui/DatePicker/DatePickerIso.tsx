'use client';

import React from 'react';
import type { CalendarDate } from '@internationalized/date';

import { DatePicker, type DatePickerProps } from './DatePicker';
import {
  calendarDateToIsoDateString,
  isoDateStringToCalendarDate,
} from '@/components/ui/DateField';

export interface DatePickerIsoProps
  extends Omit<
    DatePickerProps<CalendarDate>,
    'value' | 'defaultValue' | 'onChange' | 'minValue' | 'maxValue'
  > {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  minValue?: string;
  maxValue?: string;
}

export function DatePickerIso({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  ...props
}: DatePickerIsoProps) {
  return (
    <DatePicker<CalendarDate>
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
