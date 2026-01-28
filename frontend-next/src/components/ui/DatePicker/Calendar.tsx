'use client';

import clsx from 'clsx';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import React from 'react';
import {
  Button,
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  type CalendarProps,
  type DateValue,
  Heading,
} from 'react-aria-components';

export function Calendar<T extends DateValue>({ className, ...props }: CalendarProps<T>) {
  return (
    <AriaCalendar {...props} className={clsx('datepicker__calendar', className)}>
      <header className='datepicker__calendar-header'>
        <Button slot='previous' className='datepicker__calendar-nav'>
          <IconChevronLeft size={16} aria-hidden />
        </Button>
        <Heading className='datepicker__calendar-heading' />
        <Button slot='next' className='datepicker__calendar-nav'>
          <IconChevronRight size={16} aria-hidden />
        </Button>
      </header>

      <CalendarGrid className='datepicker__calendar-grid'>
        <CalendarGridHeader>
          {(day) => (
            <CalendarHeaderCell className='datepicker__calendar-weekday'>{day}</CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => (
            <CalendarCell date={date} className='datepicker__calendar-cell'>
              {({ formattedDate }) => (
                <span className='datepicker__calendar-cellText'>{formattedDate}</span>
              )}
            </CalendarCell>
          )}
        </CalendarGridBody>
      </CalendarGrid>
    </AriaCalendar>
  );
}
