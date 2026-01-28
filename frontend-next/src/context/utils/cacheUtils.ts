export interface CacheOptions {
  duration: number;
  key: string;
}

export const isCacheValid = (timestamp: number, duration: number): boolean => {
  return Date.now() - timestamp < duration;
};

export const createCacheKey = (type: string, id?: string): string => {
  return id ? `${type}_${id}` : type;
};

// Cache durations in milliseconds
export const CACHE_DURATIONS = {
  LOCALES: 24 * 60 * 60 * 1000, // 24 hours
  ORGANIZATIONS: 24 * 60 * 60 * 1000, // 24 hours  
  PROJECTS: 60 * 60 * 1000, // 1 hour
  PROJECT_DETAILS: 30 * 60 * 1000, // 30 minutes
  ASSIGNMENTS: 30 * 60 * 1000, // 30 minutes
  COMMUNICATIONS: 30 * 60 * 1000, // 30 minutes
} as const;

export const logCacheAction = (action: 'hit' | 'miss' | 'set' | 'clear', key: string, details?: string): void => {
  const timestamp = new Date().toISOString();
  console.log(`[Cache ${action.toUpperCase()}] ${key} ${details ? `- ${details}` : ''} at ${timestamp}`);
}; 
