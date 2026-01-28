'use client';

import { IconCalendar, IconClock, IconInfoCircle } from '@tabler/icons-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import React, { useMemo } from 'react';
import { useDateTimeViewMode } from './useDateTimeViewMode';
import {
  Badge,
  Flex,
  Hint,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
  Skeleton,
  Text,
  type TextSize,
} from '@/components/ui';

// Configure dayjs plugins
dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);

interface DateTimeCellProps {
  value?: unknown;
  format?: string; // dayjs format string (used for absolute format when not relative)
  showTime?: boolean; // for date type
  relative?: boolean; // show relative time by default (e.g., "2 hours ago")
  serverTimezone?: string; // server timezone (default: America/New_York)
  render?: () => React.ReactNode;
  showIcon?: boolean;
  size?: TextSize;
  disableHoverCard?: boolean;
}

function safeDisplayValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'number') return new Date(value).toISOString();
  if (typeof value === 'boolean' || typeof value === 'bigint') return String(value);
  if (value === null) return 'null';
  if (value === undefined) return '';

  // Avoid default stringification like "[object Object]".
  try {
    const json = JSON.stringify(value);
    if (json !== undefined) return json;
  } catch {
    // ignore
  }

  return Object.prototype.toString.call(value);
}

function DateTimeCell({
  value,
  format,
  showTime = true,
  relative = true, // Default to relative time (if not explicitly set to false)
  serverTimezone: _serverTimezone = 'America/New_York',
  render,
  showIcon = false,
  size = '2xsmall',
  disableHoverCard = false,
}: DateTimeCellProps) {
  // Use global hook for synchronized view mode across all DateTimeCell components
  const { viewMode, setViewMode } = useDateTimeViewMode();

  // Hooks must be unconditional: compute derived values before any early returns.
  const originalValue = useMemo(() => safeDisplayValue(value), [value]);

  const date = useMemo(() => {
    if (!value) return null;
    if (value instanceof Date) return dayjs(value);
    if (typeof value === 'string' || typeof value === 'number') return dayjs(value);
    return null;
  }, [value]);

  const isValidDate = Boolean(date && date.isValid());

  // Determine if this cell should use global preference or forced absolute mode
  // If relative is explicitly set to false, always use absolute mode
  // Otherwise, use global preference
  const isForcedAbsolute = relative === false;
  const isRelative = isForcedAbsolute ? false : viewMode === 'relative';

  const formattedDate = useMemo(() => {
    if (!date || !date.isValid()) return '';
    if (isRelative) return date.fromNow();
    if (format) return date.format(format);
    if (showTime) return date.format('MMM D, YYYY h:mm A');
    return date.format('MMM D, YYYY');
  }, [date, isRelative, format, showTime]);

  const hoverContent = useMemo(() => {
    if (!date || !date.isValid()) return null;

    // Format relative time (e.g., "1 month, 7 days, 16 hours ago")
    const relativeTimeStr = date.fromNow();

    // Format UTC time - separate date and time
    const utcDate = date.utc().format('MMMM D, YYYY');
    const utcTime = date.utc().format('hh:mm:ss A');

    // Format user's local timezone - separate date and time
    const localDate = date.format('MMMM D, YYYY');
    const localTime = date.format('hh:mm:ss A');

    // Get timezone offset (e.g., +03:00 -> GMT+3)
    const offset = date.utcOffset();
    const offsetHours = Math.floor(Math.abs(offset) / 60);
    const offsetMinutes = Math.abs(offset) % 60;
    const offsetSign = offset >= 0 ? '+' : '-';
    const localTimezone = `GMT${offsetSign}${offsetHours}${offsetMinutes > 0 ? `:${offsetMinutes.toString().padStart(2, '0')}` : ''}`;

    return {
      relative: relativeTimeStr,
      original: originalValue,
      utcDate,
      utcTime,
      localDate,
      localTime,
      localTimezone,
    };
  }, [date, originalValue]);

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

  if (!date) {
    return (
      <Text size={size} color='gray'>
        Invalid date
      </Text>
    );
  }

  if (!isValidDate) {
    return (
      <Text size={size} color='gray'>
        Invalid date
      </Text>
    );
  }

  const handleClick = (e: React.MouseEvent) => {
    // Only allow toggle if not forced to absolute mode
    if (isForcedAbsolute) {
      return;
    }
    e.stopPropagation();
    const newMode = isRelative ? 'absolute' : 'relative';
    setViewMode(newMode);
  };

  const cursorStyle = isForcedAbsolute ? 'default' : 'pointer';

  // Choose icon based on showTime prop
  const IconComponent = showTime ? IconClock : IconCalendar;

  const cellContent = showIcon ? (
    <Flex
      align='center'
      gap='1'
      className='hasHoverCard data-cell--has-hover-card'
      style={{
        cursor: cursorStyle,
        userSelect: 'none',
        display: 'inline-flex',
      }}
      onClick={handleClick}
    >
      <IconComponent size={12} style={{ color: 'var(--gray-9)' }} />
      <Text size={size}>{formattedDate}</Text>
    </Flex>
  ) : (
    <Text
      size={size}
      className='hasHoverCard data-cell--has-hover-card'
      style={{
        cursor: cursorStyle,
        userSelect: 'none',
      }}
      onClick={handleClick}
    >
      {formattedDate}
    </Text>
  );

  // Type-safety: hoverContent can be null per typing, even though we already gated on valid dates.
  // In that rare case, render the cell without a hover card.
  if (!hoverContent || disableHoverCard) {
    return <>{cellContent}</>;
  }

  return (
    <HoverCardRoot>
      <HoverCardTrigger asChild>{cellContent}</HoverCardTrigger>
      <HoverCardContent size='2' style={{ width: 400, maxWidth: '500px' }}>
        <Flex direction='column' gap='3'>
          {/* Relative time at the top */}
          <Text size='2xsmall' weight='medium' mb='2'>
            {hoverContent.relative}
          </Text>

          {/* Absolute times - simplified without DataList for now */}
          <Flex direction='column' gap='2'>
            <Flex direction='row' gap='2' justify='between' align='center'>
              <Badge size='xsmall'>Original</Badge>
              <Text size='2xsmall'>{hoverContent.original}</Text>
            </Flex>
            <Flex direction='row' gap='2' justify='between' align='center'>
              <Badge size='xsmall'>UTC</Badge>
              <Flex direction='row' gap='2' align='end'>
                <Text size='2xsmall'>{hoverContent.utcDate}</Text>
                <Text size='2xsmall' color='secondary'>
                  {hoverContent.utcTime}
                </Text>
              </Flex>
            </Flex>
            <Flex direction='row' gap='2' justify='between' align='center'>
              <Badge size='xsmall'>{hoverContent.localTimezone}</Badge>
              <Flex direction='row' gap='2' align='end' justify='between'>
                <Text size='2xsmall'>{hoverContent.localDate}</Text>
                <Text size='2xsmall' color='secondary'>
                  {hoverContent.localTime}
                </Text>
              </Flex>
            </Flex>
          </Flex>

          {/* Hint for toggle */}
          {!isForcedAbsolute && (
            <Flex style={{ marginTop: '4px' }}>
              <Hint icon={<IconInfoCircle />}>Click to change view</Hint>
            </Flex>
          )}
        </Flex>
      </HoverCardContent>
    </HoverCardRoot>
  );
}

export function DateTimeCellSkeleton() {
  return <Skeleton style={{ width: '140px', height: '16px', borderRadius: '4px' }} />;
}

export default DateTimeCell;
