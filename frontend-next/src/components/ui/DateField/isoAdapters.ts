'use client';

import { type CalendarDate, parseDate } from '@internationalized/date';

export function isoDateStringToCalendarDate(value: string | null | undefined): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

export function calendarDateToIsoDateString(value: CalendarDate | null | undefined): string {
  if (!value) return '';
  // CalendarDate#toString() returns an ISO-8601 date string: YYYY-MM-DD
  return value.toString();
}
