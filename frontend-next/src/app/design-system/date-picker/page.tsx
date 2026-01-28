'use client';

import { getLocalTimeZone, parseDate, today } from '@internationalized/date';
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  DateField,
  DateFieldIso,
  DatePickerIso,
  DatePickerIsoWithActions,
  Flex,
  Heading,
  Section,
  Text,
  TextField,
} from '@/components/ui';

export default function DatePickerDesignSystemPage() {
  const [isoDate, setIsoDate] = React.useState<string>('2026-01-15');
  const minToday = today(getLocalTimeZone()).toString();
  const maxInTenDays = today(getLocalTimeZone()).add({ days: 10 }).toString();

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              DateField & DatePicker
            </Heading>
            <Text size='2' color='gray'>
              React Aria based date inputs integrated into the design system. Includes both
              DateValue API and ISO string adapters for form-friendly usage.
            </Text>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>ISO string API (recommended for this project)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap='4' wrap='wrap' align='end'>
                <DateFieldIso
                  label='DateFieldIso'
                  value={isoDate}
                  onChange={setIsoDate}
                  minValue={minToday}
                  size='medium'
                  variant='outlined'
                />
                <DatePickerIso
                  label='DatePickerIso'
                  value={isoDate}
                  onChange={setIsoDate}
                  minValue={minToday}
                  size='medium'
                  variant='outlined'
                />
                <DatePickerIso
                  label='Locale override (de-DE)'
                  value={isoDate}
                  onChange={setIsoDate}
                  locale='de-DE'
                  size='medium'
                  variant='outlined'
                />
                <div style={{ minWidth: 220 }}>
                  <Text size='1' color='gray'>
                    Current value
                  </Text>
                  <Text size='2' weight='medium'>
                    {isoDate || '—'}
                  </Text>
                </div>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Unavailable dates (min/max + isDateUnavailable)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap='4' wrap='wrap' align='end'>
                <DatePickerIso
                  label='Next 10 days only (weekends unavailable)'
                  value={isoDate}
                  onChange={setIsoDate}
                  minValue={minToday}
                  maxValue={maxInTenDays}
                  isDateUnavailable={(date) => {
                    // `date` is CalendarDate here for DatePickerIso
                    const dayOfWeek = date.toDate(getLocalTimeZone()).getDay();
                    return dayOfWeek === 0 || dayOfWeek === 6;
                  }}
                  helpText='Weekends are disabled; max 10 days from today.'
                  size='medium'
                />
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Popover actions (Today / Cancel / Apply)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap='4' wrap='wrap' align='end'>
                <DatePickerIsoWithActions
                  label='DatePickerIsoWithActions'
                  value={isoDate}
                  onChange={setIsoDate}
                  minValue={minToday}
                  size='medium'
                  variant='outlined'
                  helpText='Changes commit only on Apply.'
                />
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>DateValue API (React Aria native)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap='4' wrap='wrap' align='end'>
                <DateField
                  label='DateField (CalendarDate)'
                  defaultValue={parseDate('2026-01-15')}
                  size='medium'
                  variant='outlined'
                />
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>States</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap='4' wrap='wrap' align='end'>
                <DatePickerIso
                  label='Required'
                  required
                  value={isoDate}
                  onChange={setIsoDate}
                  size='small'
                />
                <DatePickerIso label='Disabled' isDisabled defaultValue='2026-01-15' size='small' />
                <DatePickerIso
                  label='Error'
                  value={isoDate}
                  onChange={setIsoDate}
                  error
                  errorMessage='Please pick a valid date'
                  size='small'
                />
                <DatePickerIso
                  label='Help text'
                  value={isoDate}
                  onChange={setIsoDate}
                  helpText='Dates are stored as ISO strings: YYYY-MM-DD'
                  size='small'
                />
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>TextField opt-in integration</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap='4' wrap='wrap' align='end'>
                <TextField
                  label='Native date input (default)'
                  type='date'
                  useDatePicker={false}
                  size='medium'
                  value={isoDate}
                  onChange={(e) => setIsoDate(e.target.value)}
                  minDate={minToday}
                />
                <TextField
                  label='React Aria DatePicker (opt-in)'
                  type='date'
                  useDatePicker
                  size='medium'
                  value={isoDate}
                  onChange={(e) => setIsoDate(e.target.value)}
                  minDate={minToday}
                />
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
