'use client';

import dayjs from 'dayjs';
import { IconCalendar } from '@tabler/icons-react';
import React from 'react';
import { Flex, Text, type TextSize } from '@/components/ui';

interface DateCellProps {
  value?: unknown;
  format?: string; // dayjs format string
  render?: () => React.ReactNode;
  showIcon?: boolean;
  size?: TextSize;
}

function DateCell({ value, format, render, showIcon = false, size = '2xsmall' }: DateCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  if (!value) {
    return (
      <Text size={size} color='gray'>
        —
      </Text>
    );
  }

  let date: dayjs.Dayjs;

  if (value instanceof Date) {
    date = dayjs(value);
  } else if (typeof value === 'string' || typeof value === 'number') {
    date = dayjs(value);
  } else {
    return (
      <Text size={size} color='gray'>
        Invalid date
      </Text>
    );
  }

  if (!date.isValid()) {
    return (
      <Text size={size} color='gray'>
        Invalid date
      </Text>
    );
  }

  const dateValue = format ? date.format(format) : date.format('MMM D, YYYY');

  if (showIcon) {
    return (
      <Flex align='center' gap='1' className='data-cell__date'>
        <IconCalendar size={12} style={{ color: 'var(--gray-9)' }} />
        <Text size={size}>{dateValue}</Text>
      </Flex>
    );
  }

  return (
    <Text size={size} className='data-cell__date'>
      {dateValue}
    </Text>
  );
}

export default DateCell;
