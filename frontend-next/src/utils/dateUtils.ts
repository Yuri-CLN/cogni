import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import updateLocale from 'dayjs/plugin/updateLocale';

// Initialize dayjs plugins
dayjs.extend(relativeTime);
dayjs.extend(updateLocale);

// Configure custom locale for better relative time messages
dayjs.updateLocale('en', {
  relativeTime: {
    future: 'in %s',
    past: '%s ago',
    s: 'a few seconds',
    m: '1 minute',
    mm: '%d minutes',
    h: '1 hour',
    hh: '%d hours',
    d: '1 day',
    dd: '%d days',
    M: '1 month',
    MM: '%d months',
    y: '1 year',
    yy: '%d years',
  },
});

/**
 * Formats a date as relative time (e.g., "2 minutes ago", "3 days ago")
 */
export const formatRelativeTime = (date: string | Date): string => {
  if (!date) return 'Unknown';

  try {
    return dayjs(date).fromNow();
  } catch (error) {
    console.error('Error formatting relative time:', error);
    return 'Unknown';
  }
};

/**
 * Formats a date as a localized date string (e.g., "Dec 31, 2024")
 */
export const formatDate = (date: string | Date, format?: string): string => {
  if (!date) return 'Unknown';

  try {
    if (format) {
      return dayjs(date).format(format);
    }
    return dayjs(date).format('MMM D, YYYY');
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Unknown';
  }
};

/**
 * Formats a date for display with relative time for recent dates and absolute for older dates
 */
export const formatSmartDate = (date: string | Date): string => {
  if (!date) return 'Unknown';

  try {
    const daysDiff = dayjs().diff(dayjs(date), 'days');

    // For dates within the last 7 days, show relative time
    if (daysDiff <= 7) {
      return formatRelativeTime(date);
    }

    // For older dates, show absolute date
    return formatDate(date);
  } catch (error) {
    console.error('Error formatting smart date:', error);
    return 'Unknown';
  }
};

/**
 * Checks if a date is overdue (past today)
 */
export const isOverdue = (date: string | Date): boolean => {
  if (!date) return false;

  try {
    return dayjs(date).isBefore(dayjs(), 'day');
  } catch (error) {
    console.error('Error checking overdue date:', error);
    return false;
  }
};

/**
 * Formats a target date with appropriate styling context
 */
export const formatTargetDate = (
  date: string | Date,
): {
  formatted: string;
  isOverdue: boolean;
  isToday: boolean;
  isSoon: boolean;
} => {
  if (!date) {
    return {
      formatted: 'No date set',
      isOverdue: false,
      isToday: false,
      isSoon: false,
    };
  }

  try {
    const targetDay = dayjs(date);
    const today = dayjs();
    const daysDiff = targetDay.diff(today, 'days');

    return {
      formatted: targetDay.format('DD/MM/YYYY'),
      isOverdue: daysDiff < 0,
      isToday: daysDiff === 0,
      isSoon: daysDiff > 0 && daysDiff <= 3, // Within next 3 days
    };
  } catch (error) {
    console.error('Error formatting target date:', error);
    return {
      formatted: 'Invalid date',
      isOverdue: false,
      isToday: false,
      isSoon: false,
    };
  }
};
