import type { TranslateNowFile, TranslateNowTask } from './types';
import { needsOcr } from './constants';

/**
 * File → Import or Convert (Convert only for pdf/images)
 * Convert → Import
 * Import → Translation
 */
export function getAvailableNextTaskTypes(
  source: 'file' | TranslateNowTask['type'],
  file: TranslateNowFile,
  _parentTask?: TranslateNowTask | null
): Array<'convert' | 'import' | 'translation'> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const ocrNeeded = needsOcr(ext);

  if (source === 'file') {
    const options: Array<'convert' | 'import'> = [];
    if (ocrNeeded) options.push('convert'); // PDF/images: convert (OCR) first
    options.push('import'); // All files can import directly (docx, etc.) or after convert
    return options;
  }

  if (source === 'convert') {
    return ['import'];
  }

  if (source === 'import') {
    return ['translation'];
  }

  return [];
}

export function getTaskChildren(tasks: TranslateNowTask[], parentTaskId: string): TranslateNowTask[] {
  return tasks.filter((t) => t.parentTaskId === parentTaskId);
}

export function getTasksByLevel(tasks: TranslateNowTask[]): TranslateNowTask[][] {
  const level0 = tasks.filter((t) => t.parentTaskId === null);
  if (level0.length === 0) return [];

  const levels: TranslateNowTask[][] = [level0];
  let current = level0;
  while (current.length > 0) {
    const nextIds = new Set(current.map((t) => t.id));
    const next = tasks.filter((t) => t.parentTaskId !== null && nextIds.has(t.parentTaskId));
    if (next.length === 0) break;
    levels.push(next);
    current = next;
  }
  return levels;
}
