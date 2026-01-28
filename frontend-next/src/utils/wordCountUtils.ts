/**
 * Utility functions for formatting and displaying word counts
 */

/**
 * Format a word count number into a human-readable string
 * @param count - The word count number
 * @returns Formatted string like "2.3K words" or "1.2M words"
 */
export function formatWordCount(count: number | null | undefined): string {
  if (count === null || count === undefined || count === 0) {
    return '0 words';
  }

  if (count < 1000) {
    return `${count} word${count === 1 ? '' : 's'}`;
  }

  if (count < 1000000) {
    const formatted = (count / 1000).toFixed(1);
    // Remove trailing .0
    const clean = formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted;
    return `${clean}K words`;
  }

  if (count < 1000000000) {
    const formatted = (count / 1000000).toFixed(1);
    // Remove trailing .0
    const clean = formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted;
    return `${clean}M words`;
  }

  const formatted = (count / 1000000000).toFixed(1);
  // Remove trailing .0
  const clean = formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted;
  return `${clean}B words`;
}

/**
 * Format a compact word count for table displays
 * @param count - The word count number
 * @returns Compact formatted string like "2.3K" or "1.2M"
 */
export function formatWordCountCompact(count: number | null | undefined): string {
  if (count === null || count === undefined || count === 0) {
    return '0';
  }

  if (count < 1000) {
    return count.toString();
  }

  if (count < 1000000) {
    const formatted = (count / 1000).toFixed(1);
    // Remove trailing .0
    return formatted.endsWith('.0') ? formatted.slice(0, -2) + 'K' : formatted + 'K';
  }

  if (count < 1000000000) {
    const formatted = (count / 1000000).toFixed(1);
    // Remove trailing .0
    return formatted.endsWith('.0') ? formatted.slice(0, -2) + 'M' : formatted + 'M';
  }

  const formatted = (count / 1000000000).toFixed(1);
  // Remove trailing .0
  return formatted.endsWith('.0') ? formatted.slice(0, -2) + 'B' : formatted + 'B';
}

/**
 * Format files and word count together for display
 * @param filesCount - Number of files
 * @param wordCount - Number of words
 * @returns Formatted string like "2 files / 2.3K words"
 */
export function formatFilesAndWords(
  filesCount: number, 
  wordCount: number | null | undefined
): string {
  const filesStr = `${filesCount} file${filesCount === 1 ? '' : 's'}`;
  
  if (wordCount === null || wordCount === undefined || wordCount === 0) {
    return filesStr;
  }
  
  return `${filesStr} / ${formatWordCountCompact(wordCount)} words`;
}

/**
 * Calculate total word count from project data
 * @param project - Project object
 * @returns Total word count across all files
 */
export function calculateTotalWordCount(project: {
  totalWordCount?: number;
  filesToTranslateWordCount?: number;
  referenceFilesWordCount?: number;
}): number {
  // If we have totalWordCount, use it
  if (project.totalWordCount !== undefined && project.totalWordCount !== null) {
    return project.totalWordCount;
  }
  
  // Otherwise, calculate from individual counts
  const translateWords = project.filesToTranslateWordCount || 0;
  const referenceWords = project.referenceFilesWordCount || 0;
  
  return translateWords + referenceWords;
}
