export const STORAGE_KEYS = {
  PROJECTS: 'cogdebrief_projects',
  PARTICIPANTS: 'cogdebrief_participants',
  GUIDES: 'cogdebrief_guides',
  DOCUMENTS: 'cogdebrief_documents',
  INTERVIEWS: 'cogdebrief_interviews',
} as const;

export function getStoredData<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setStoredData<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}
