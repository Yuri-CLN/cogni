'use client';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { IconAlertTriangle, IconCalendar, IconFlame } from '@tabler/icons-react';
import React, { useState } from 'react';
import {
  Flex,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
  Separator,
  Skeleton,
  Text,
  type TextSize,
} from '@/components/ui';
import { formatDate, formatTargetDate } from '@/utils/dateUtils';

// Initialize dayjs plugins
dayjs.extend(relativeTime);

interface TargetDateCellProps {
  value?: unknown;
  render?: () => React.ReactNode;
  showIcon?: boolean;
  size?: TextSize;
  relative?: boolean; // show relative time by default (e.g., "in 2 days"), if false always show full date
}

type ViewMode = 'relative' | 'full';

function TargetDateCell({
  value,
  render,
  showIcon = true,
  size = '2xsmall',
  relative,
}: TargetDateCellProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('relative');

  // Determine if this cell should use forced mode or allow toggle
  // If relative is explicitly set to false, always use full mode
  // If relative is explicitly set to true, always use relative mode
  // Otherwise, use local state for toggle
  const isForcedFull = relative === false;
  const isForcedRelative = relative === true;
  const effectiveViewMode: ViewMode = isForcedFull
    ? 'full'
    : isForcedRelative
      ? 'relative'
      : viewMode;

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

  let date: dayjs.Dayjs | null = null;

  if (value instanceof Date) {
    date = dayjs(value);
  } else if (typeof value === 'string' || typeof value === 'number') {
    date = dayjs(value);
  }

  if (!date || !date.isValid()) {
    return (
      <Text size={size} color='gray'>
        Invalid date
      </Text>
    );
  }

  const targetInfo = formatTargetDate(date.toISOString());
  const today = dayjs();
  const daysDiff = date.diff(today, 'days');

  // Handle click to toggle view mode
  // Only allow toggle if relative prop is not explicitly set
  const handleClick = () => {
    // Don't allow toggle if mode is forced
    if (isForcedFull || isForcedRelative) {
      return;
    }
    setViewMode((prev) => (prev === 'relative' ? 'full' : 'relative'));
  };

  // Determine display text, color, and icon based on view mode and urgency
  let displayText: string;
  let color: 'error' | 'orange' | 'amber' | 'gray' = 'gray';
  let IconComponent: React.ElementType = IconCalendar;

  if (effectiveViewMode === 'full') {
    // Full date format: "Jan 15, 2024"
    displayText = formatDate(date.toISOString(), 'MMM D, YYYY');
    // Keep color based on status
    if (targetInfo.isOverdue) {
      color = 'error';
      IconComponent = IconAlertTriangle;
    } else if (targetInfo.isToday) {
      color = 'orange';
      IconComponent = IconFlame;
    } else if (targetInfo.isSoon) {
      color = 'amber';
      IconComponent = IconFlame;
    } else {
      color = 'gray';
      IconComponent = IconCalendar;
    }
  } else {
    // Relative format (default)
    if (targetInfo.isOverdue) {
      // Past date - show "Overdue by X days"
      const overdueDays = Math.abs(daysDiff);
      displayText =
        overdueDays === 0
          ? 'Overdue today'
          : overdueDays === 1
            ? 'Overdue 1 day'
            : `Overdue ${overdueDays} days`;
      color = 'error';
      IconComponent = IconAlertTriangle;
    } else if (targetInfo.isToday) {
      // Today
      displayText = 'Today';
      color = 'orange';
      IconComponent = IconFlame;
    } else if (targetInfo.isSoon) {
      // Within next 3 days - show relative time
      displayText = date.fromNow(); // "in 2 days"
      color = 'amber';
      IconComponent = IconFlame;
    } else if (daysDiff > 0) {
      // Future date beyond 3 days - show relative time
      displayText = date.fromNow(); // "in 5 days"
      color = 'gray';
      IconComponent = IconCalendar;
    } else {
      // Fallback to formatted date
      displayText = targetInfo.formatted;
      color = 'gray';
      IconComponent = IconCalendar;
    }
  }

  // Hover card content with additional information
  const hoverCardContent = (
    <Flex
      direction='column'
      gap='2'
      style={{ width: '100%', minWidth: '200px', maxWidth: '280px' }}
    >
      <Flex align='center' gap='2'>
        <IconCalendar size={16} style={{ color: 'var(--gray-9)' }} />
        <Text size='xsmall' weight='medium'>
          Due Date
        </Text>
      </Flex>
      <Separator />
      <Flex direction='column' gap='1'>
        <Text size='2xsmall' color='gray'>
          Full Date
        </Text>
        <Text size='xsmall' weight='medium'>
          {formatDate(date.toISOString(), 'MMMM D, YYYY')}
        </Text>
      </Flex>
      <Flex direction='column' gap='1'>
        <Text size='2xsmall' color='gray'>
          Time Until Due
        </Text>
        <Text size='xsmall' weight='medium'>
          {daysDiff < 0
            ? `Overdue by ${Math.abs(daysDiff)} ${Math.abs(daysDiff) === 1 ? 'day' : 'days'}`
            : daysDiff === 0
              ? 'Due today'
              : `Due in ${daysDiff} ${daysDiff === 1 ? 'day' : 'days'}`}
        </Text>
      </Flex>
      <Flex direction='column' gap='1'>
        <Text size='2xsmall' color='gray'>
          Status
        </Text>
        <Text size='xsmall' weight='medium' color={color}>
          {targetInfo.isOverdue
            ? 'Overdue'
            : targetInfo.isToday
              ? 'Due Today'
              : targetInfo.isSoon
                ? 'Due Soon'
                : 'Upcoming'}
        </Text>
      </Flex>
      <Separator />
      {!(isForcedFull || isForcedRelative) && (
        <Text size='3xsmall' color='gray'>
          Click to toggle date format
        </Text>
      )}
    </Flex>
  );

  // Determine cursor style - only pointer if toggle is allowed
  const cursorStyle = isForcedFull || isForcedRelative ? 'default' : 'pointer';

  const cellContent = (
    <Flex
      align='center'
      gap='1'
      className='data-cell--has-hover-card'
      style={{ display: 'inline-flex', width: 'auto', cursor: cursorStyle }}
      onClick={handleClick}
    >
      {showIcon && <IconComponent size={12} style={{ color: `var(--${color}-9)` }} />}
      <Text size={size} color={color} className='hasHoverCard'>
        {displayText}
      </Text>
    </Flex>
  );

  return (
    <HoverCardRoot>
      <HoverCardTrigger asChild>{cellContent}</HoverCardTrigger>
      <HoverCardContent size='2'>{hoverCardContent}</HoverCardContent>
    </HoverCardRoot>
  );
}

export function TargetDateCellSkeleton() {
  return (
    <Skeleton
      style={{
        width: '100px',
        minWidth: 16,
        height: 16,
        borderRadius: '4px',
      }}
    />
  );
}

export default TargetDateCell;
