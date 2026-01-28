export type DateTimeViewMode = 'relative' | 'absolute';

const STORAGE_KEY = 'datetime-cell-view-preference';

export interface DateTimePreference {
  viewMode: DateTimeViewMode;
}

export const loadDateTimePreference = (): DateTimeViewMode => {
  if (typeof window === 'undefined') {
    return 'relative';
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored) as unknown;
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'viewMode' in parsed &&
        ((parsed as Record<string, unknown>).viewMode === 'relative' ||
          (parsed as Record<string, unknown>).viewMode === 'absolute')
      ) {
        return (parsed as Record<string, unknown>).viewMode as DateTimeViewMode;
      }
    }
  } catch (error) {
    console.error('Failed to load datetime preference:', error);
  }

  return 'relative';
};

export const saveDateTimePreference = (viewMode: DateTimeViewMode): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const preference: DateTimePreference = { viewMode };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preference));
  } catch (error) {
    console.error('Failed to save datetime preference:', error);
  }
};
