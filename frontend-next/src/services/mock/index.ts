// Main exports for the mock system
export * from './api/localApi';
export * from './localStorage';
export * from './utils/dataHelpers';
export * from './adapters/legacyAdapters';

// Data exports
export { emptyAppData } from './data/emptyState';
export { demoAppData } from './data/demoData';

// Context export
export { AppDataProvider, useAppData } from '@/context/AppDataContext';

// UI Component export
export { DataManagerPopover } from '@/components/ui'; 
