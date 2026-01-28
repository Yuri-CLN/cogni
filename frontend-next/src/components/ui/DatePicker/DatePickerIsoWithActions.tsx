'use client';

import React from 'react';
import { type CalendarDate, getLocalTimeZone, today } from '@internationalized/date';

import { Button as DsButton, Flex } from '@/components/ui';
import { DatePicker, type DatePickerProps } from './DatePicker';
import {
  calendarDateToIsoDateString,
  isoDateStringToCalendarDate,
} from '@/components/ui/DateField';

export interface DatePickerIsoWithActionsProps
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

/**
 * DatePickerIsoWithActions
 * - Uses ISO string API (YYYY-MM-DD)
 * - Adds Today / Cancel / Apply actions
 * - Commits changes only on Apply
 */
export function DatePickerIsoWithActions({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  isOpen,
  onOpenChange,
  ...props
}: DatePickerIsoWithActionsProps) {
  const isControlled = value !== undefined;

  const [uncontrolledValue, setUncontrolledValue] = React.useState<string>(defaultValue ?? '');
  const committedIso = isControlled ? (value ?? '') : uncontrolledValue;

  const [openInternal, setOpenInternal] = React.useState(false);
  const open = isOpen ?? openInternal;
  const setOpen = onOpenChange ?? setOpenInternal;

  const [draft, setDraft] = React.useState<CalendarDate | null>(
    isoDateStringToCalendarDate(committedIso),
  );

  // When opening: snapshot current committed value into draft.
  React.useEffect(() => {
    if (open) {
      setDraft(isoDateStringToCalendarDate(committedIso));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const commit = React.useCallback(
    (next: CalendarDate | null) => {
      const nextIso = calendarDateToIsoDateString(next);
      if (!isControlled) setUncontrolledValue(nextIso);
      onChange?.(nextIso);
    },
    [isControlled, onChange],
  );

  return (
    <DatePicker<CalendarDate>
      {...props}
      isOpen={open}
      onOpenChange={setOpen}
      value={draft}
      minValue={minValue ? isoDateStringToCalendarDate(minValue) : null}
      maxValue={maxValue ? isoDateStringToCalendarDate(maxValue) : null}
      onChange={(next) => setDraft(next)}
      popoverFooter={
        <div className='datepicker__actions'>
          <Flex justify='between' align='center' gap='3'>
            <DsButton
              size='small'
              variant='outlined'
              color='default'
              onClick={() => setDraft(today(getLocalTimeZone()))}
            >
              Today
            </DsButton>

            <Flex gap='2'>
              <DsButton
                size='small'
                variant='outlined'
                color='default'
                onClick={() => {
                  setDraft(isoDateStringToCalendarDate(committedIso));
                  setOpen(false);
                }}
              >
                Cancel
              </DsButton>
              <DsButton
                size='small'
                variant='contained'
                color='primary'
                onClick={() => {
                  commit(draft);
                  setOpen(false);
                }}
              >
                Apply
              </DsButton>
            </Flex>
          </Flex>
        </div>
      }
    />
  );
}
