/**
 * API Configuration
 * Centralized configuration for API endpoints and security settings
 */

// Environment-based configuration
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';

// API Base URLs from environment variables with secure fallbacks
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8000',
  ATHENA_URL: process.env.NEXT_PUBLIC_ATHENA_URL || 'http://athena.internal',
  BASE_PATH: '/cogdebrief',

  // Security settings
  ENABLE_DEBUG: process.env.NEXT_PUBLIC_ENABLE_DEBUG === 'true' || isDevelopment,
  ENABLE_DEV_AUTH_BYPASS:
    process.env.NEXT_PUBLIC_ENABLE_DEV_AUTH_BYPASS !== 'false' && isDevelopment,

  // Session configuration
  SESSION_TIMEOUT: parseInt(process.env.NEXT_PUBLIC_SESSION_TIMEOUT || '3600000'), // 1 hour
  SESSION_WARNING_TIME: parseInt(process.env.NEXT_PUBLIC_SESSION_WARNING_TIME || '3300000'), // 55 minutes

  // Request configuration
  REQUEST_TIMEOUT: 100000, // 100 seconds
  MAX_RETRIES: 3,
} as const;

/**
 * Hermes API toggle.
 *
 * This repository (CogDebrief) can run without Hermes backend endpoints.
 * Keep Hermes API disabled by default; enable explicitly via env when needed.
 */
export const ENABLE_HERMES_API = process.env.NEXT_PUBLIC_ENABLE_HERMES_API === 'true';

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh_token',
  },

  // Core APIs
  ORGANIZATIONS: '/hermes-api/v1/organizations',
  ATHENA_ORGANIZATIONS: '/api/core/organizations',
  PROJECTS: '/hermes-api/v1/projects',
  PROJECT_REQUESTS: '/hermes-api/v1/project-requests',
  PROJECT_REQUEST: '/hermes-api/v1/project-requests/{projectRequestId}',
  PROJECT_REQUEST_PRICING_EXCEL: '/hermes-api/v1/project-requests/{projectRequestId}/pricing-excel',
  PROJECT_REQUEST_CONVERT: '/hermes-api/v1/project-requests/{projectRequestId}/convert-to-project',
  PROJECT_REQUEST_TRIGGER_PRICING:
    '/hermes-api/v1/project-requests/{projectRequestId}/trigger-pricing',
  CLIENT_PROJECTS: '/hermes-api/v1/client-projects',
  CLIENT_PROJECT_ASSIGNMENTS: '/hermes-api/v1/client-projects/{projectId}/assignments',
  CLIENT_PROJECT_COMMENTS: '/hermes-api/v1/client-projects/{projectId}/comments',
  CLIENT_PROJECT_MILESTONES: '/hermes-api/v1/client-projects/{projectId}/milestones',
  ASSIGNMENTS: '/hermes-api/v1/projects/{projectId}/assignments',
  ALL_ASSIGNMENTS: '/hermes-api/v1/assignments',
  ASSIGNMENT_DETAILS: '/hermes-api/v1/assignments/{assignmentId}',
  COMMUNICATIONS: '/hermes-api/v1/projects/{projectId}/communications',

  // User management
  USERS: '/hermes-api/v1/users',
  CURRENT_USER: '/hermes-api/v1/user/current',
  ATHENA_USER: '/api/core/auth',
  CUSTOM_STATUSES: '/hermes-api/v1/custom-statuses',

  // Workflow
  TRANSLATE_NOW: '/hermes-api/v1/translate-now',
  REATTACH_ATTACHMENTS: '/hermes-api/v1/attachments/reattach',
  LOCALES: '/hermes-api/v1/locales',
  AUTOMATIONS: '/hermes-api/v1/automations',
  AUTOMATION_TRIGGER: '/hermes-api/v1/automations/{automationId}/trigger',
  ASSIGNMENT_TYPES: '/hermes-api/v1/assignment-types',
  WORKFLOWS: '/hermes-api/v1/workflows',

  // AI and Batch Operations
  ASSIGNMENT_CHAT: '/hermes-api/v1/assignment-chat/message',
  ASSIGNMENTS_BATCH: '/hermes-api/v1/assignments-batch',
  ASSIGNMENTS_BULK_UPDATE: '/hermes-api/v1/assignments/bulk',
  BULK_CREATE_ASSIGNMENTS: '/hermes-api/v1/bulk_create_assignments',
  GET_WORKFLOW_DEF: '/hermes-api/v1/get_workflow_def',

  // Comments and Attachments
  PROJECT_COMMENTS: '/hermes-api/v1/projects/{projectId}/comments',
  ASSIGNMENT_COMMENTS: '/hermes-api/v1/assignments/{assignmentId}/comments',

  // Zendesk Configuration
  ZENDESK_CONFIG: '/hermes-api/v1/zendesk-config',

  ATHENA_TASKS: '/api/integration/tasks',
  ATHENA_RECORDS: '/api/integration/records',
  ATHENA_ISSUES: '/api/integration/issues',
  ATHENA_COMMENTS: '/api/integration/comments',

  // CogDebrief API endpoints
  COGDEBRIEF_PROJECTS: '/api/projects',
  COGDEBRIEF_PROJECTS_PAGE: '/api/projects/page',
  COGDEBRIEF_PROJECT: '/api/projects/{projectId}',
  COGDEBRIEF_PROJECT_SCALE: '/api/projects/{projectId}/scale',
  COGDEBRIEF_PROJECT_PARTICIPANTS: '/api/projects/{projectId}/participants',
  COGDEBRIEF_PROJECT_PARTICIPANT: '/api/projects/{projectId}/participants/{participantId}',
  COGDEBRIEF_PROJECT_GUIDES: '/api/projects/{projectId}/guides',
  COGDEBRIEF_PROJECT_DOCUMENTS: '/api/projects/{projectId}/documents',
} as const;

/**
 * Build full API URL
 */
export function buildApiUrl(endpoint: string, params?: Record<string, string>): string {
  let url = endpoint;

  // Replace path parameters
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`{${key}}`, encodeURIComponent(value));
    });
  }

  // Add base URL if not already present
  if (!url.startsWith('http')) {
    url = `${API_CONFIG.BASE_URL}${url}`;
  }

  return url;
}

/**
 * Validate environment configuration
 */
export function validateApiConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!API_CONFIG.BASE_URL) {
    errors.push('API_CONFIG.BASE_URL is required');
  }

  if (!API_CONFIG.ATHENA_URL) {
    errors.push('API_CONFIG.ATHENA_URL is required');
  }

  if (isProduction && API_CONFIG.ENABLE_DEV_AUTH_BYPASS) {
    errors.push('Development auth bypass must be disabled in production');
  }

  if (isProduction && API_CONFIG.ENABLE_DEBUG) {
    errors.push('Debug mode must be disabled in production');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Safe logging function that respects debug settings
 */
export function secureLog(level: 'log' | 'warn' | 'error', message: string, data?: unknown): void {
  if (!API_CONFIG.ENABLE_DEBUG && level === 'log') {
    return;
  }

  // In production, never log sensitive data
  if (isProduction && data) {
    console[level](message, '[data hidden in production]');
  } else {
    console[level](message, data);
  }
}

// Validate configuration on import
const validation = validateApiConfig();
if (!validation.isValid) {
  console.error('❌ API Configuration errors:', validation.errors);
}

export default API_CONFIG;
