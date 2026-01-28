import { ROUTES } from './routes';

/**
 * Centralized route labels mapping
 * This file contains labels for all routes in the application,
 * including those that are not in the main menu
 */
export const ROUTE_LABELS: Record<string, string> = {
  [ROUTES.HOME]: 'Home',
  [ROUTES.PROJECTS]: 'Cognitive Debrief',
  [ROUTES.CREATE_PROJECT]: 'Create Cognitive Debrief',
  [ROUTES.CLIENT_PROJECTS]: 'My Projects',
  [ROUTES.TRANSLATE_NOW]: 'Translate Now',
  [ROUTES.FILES]: 'All Files',
  [ROUTES.USERS]: 'Users',
  [ROUTES.DATA_MANAGER]: 'Data Manager',
  [ROUTES.SUPPORT]: 'Support',
  [ROUTES.SETTINGS]: 'Settings',
  [ROUTES.LOGOUT]: 'Logout',
  [ROUTES.BID_REQUEST]: 'Create Project (Bid)',
  [ROUTES.REVIEW_BIDS]: 'Review Bids',
};

/**
 * Get label for a route path with role-based customization
 * @param path - Route path
 * @param userRole - User role for role-specific labels
 * @returns Label for the route or null if not found
 */
export const getRouteLabel = (path: string): string | null => {
  const baseLabel = ROUTE_LABELS[path];

  return baseLabel || null;
};

/**
 * Get label for a route path with fallback formatting
 * @param path - Route path
 * @param userRole - User role for role-specific labels
 * @returns Label for the route or formatted path segment
 */
export const getRouteLabelWithFallback = (path: string): string => {
  const label = ROUTE_LABELS[path];
  if (label) return label;

  // Fallback: format the last segment of the path
  const segments = path.split('/').filter(Boolean);
  const lastSegment = segments[segments.length - 1];

  if (!lastSegment) return 'Home';

  return lastSegment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};
