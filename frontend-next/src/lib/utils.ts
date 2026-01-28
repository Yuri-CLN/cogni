/**
 * Utility functions for CogDebrief
 * Migrated from MVP project
 */

import dayjs from 'dayjs';

/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format date string to readable format
 * Uses dayjs which is already available in the project
 */
export function formatDate(dateString: string): string {
  return dayjs(dateString).format('MMMM D, YYYY');
}

/**
 * Format date and time
 */
export function formatDateTime(dateString: string): string {
  return dayjs(dateString).format('MMMM D, YYYY [at] h:mm A');
}

/**
 * Format date for display in tables/lists
 */
export function formatDateShort(dateString: string): string {
  return dayjs(dateString).format('MMM D, YYYY');
}
