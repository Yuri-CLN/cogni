import { demoAppData } from './data/demoData';
import { emptyAppData } from './data/emptyState';
import { validateAppData } from './utils/dataHelpers';
import type { AppData } from '@/types/AppData';

// Key for storing data in localStorage
const STORAGE_KEY = 'cliniphai_app_data';

// Check localStorage availability (for SSR)
const isLocalStorageAvailable = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

// Reading data from localStorage
export const readDataFromStorage = (): AppData => {
  if (!isLocalStorageAvailable()) {
    return emptyAppData;
  }

  try {
    const storedData = localStorage.getItem(STORAGE_KEY);

    if (!storedData) {
      return emptyAppData;
    }

    const parsedData = JSON.parse(storedData);

    if (validateAppData(parsedData)) {
      return parsedData;
    } else {
      console.warn('Invalid data structure in localStorage, returning empty state');
      return emptyAppData;
    }
  } catch (error) {
    console.error('Error reading data from localStorage:', error);
    return emptyAppData;
  }
};

// Writing data to localStorage
export const writeDataToStorage = (data: AppData): boolean => {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage is not available');
    return false;
  }

  try {
    const serializedData = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, serializedData);
    return true;
  } catch (error) {
    console.error('Error writing data to localStorage:', error);
    return false;
  }
};

// Initialization with empty data
// Creating fresh data with a unique organization ID and timestamps
// Clearing data
// Returning empty data with a base organization, but not writing it to localStorage
export const initializeEmptyData = (): AppData => {
  const data: AppData = {
    files: [],
    translationMemoryFiles: [],
  };

  writeDataToStorage(data);
  return data;
};

// Initialization with demo data
export const initializeDemoData = (): AppData => {
  const data = demoAppData;
  writeDataToStorage(data);
  return data;
};

// Clear data
export const clearStorageData = (): AppData => {
  if (isLocalStorageAvailable()) {
    localStorage.removeItem(STORAGE_KEY);
  }
  // Return empty data, but don't write it to localStorage
  // to actually clear the storage
  return {
    files: [],
    translationMemoryFiles: [],
  };
};

// Check if data exists in localStorage
export const hasStoredData = (): boolean => {
  if (!isLocalStorageAvailable()) {
    return false;
  }

  const storedData = localStorage.getItem(STORAGE_KEY);
  return storedData !== null;
};

// Get data size in localStorage (in bytes)
export const getStorageSize = (): number => {
  if (!isLocalStorageAvailable()) {
    return 0;
  }

  const storedData = localStorage.getItem(STORAGE_KEY);
  return storedData ? new Blob([storedData]).size : 0;
};

// Export data as JSON
export const exportDataAsJson = (): string => {
  const data = readDataFromStorage();
  return JSON.stringify(data, null, 2);
};

// Import data from JSON
export const importDataFromJson = (
  jsonString: string,
): { success: boolean; error?: string; data?: AppData } => {
  try {
    const parsedData = JSON.parse(jsonString);

    if (validateAppData(parsedData)) {
      writeDataToStorage(parsedData);
      return { success: true, data: parsedData };
    } else {
      return { success: false, error: 'Invalid data structure' };
    }
  } catch (error) {
    return { success: false, error: `JSON parsing error: ${error}` };
  }
};

// Save current state as new demo data
export const saveCurrentStateAsDemoData = (): { success: boolean; error?: string } => {
  try {
    const currentData = readDataFromStorage();

    if (!validateAppData(currentData)) {
      return { success: false, error: 'Current data is invalid' };
    }

    // Create TypeScript file with current data
    const timestamp = new Date().toISOString();
    const demoDataContent = `import { AppData } from '@/types/AppData'

// Generated from current state on ${timestamp}
export const demoAppData: AppData = ${JSON.stringify(currentData, null, 2)};
`;

    // In a real application, there would be an API call to save the file
    // For now, just log the content and return success
    console.log('New demo data content:', demoDataContent);

    // Can also download the file for manual update
    const blob = new Blob([demoDataContent], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `demoData-${new Date().toISOString().split('T')[0]}.ts`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return { success: true };
  } catch (error) {
    return { success: false, error: `Failed to save demo data: ${error}` };
  }
};
