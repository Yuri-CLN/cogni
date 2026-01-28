/**
 * Secure API Client
 * Handles authentication, request/response processing, and error handling
 */

import { API_CONFIG, secureLog } from '@/config/api';
import { waitForAuthStable } from '@/lib/auth-barrier';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  status: number;
}

interface ApiError extends Error {
  status?: number;
  code?: string;
}

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
  retryOnUnauthorized?: boolean;
  timeout?: number;
}

type PrimitiveParam = string | number | boolean;
type UrlParams = Record<
    string,
    PrimitiveParam | PrimitiveParam[]
>;

const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
} as const;

const COOKIE_NAME = 'access_token';
const AUTH_ENDPOINT_PREFIX = '/auth/';

/**
 * Securely get authentication token
 * Only logs warnings, never the actual token value
 */
async function getToken(): Promise<string | null> {
  try {
    if (typeof window === 'undefined') {
      const { cookies } = await import('next/headers');
      const cookieStore = await cookies();
      const token = cookieStore.get(COOKIE_NAME)?.value || null;

      if (!token) {
        secureLog('warn', '[API] No access token found in server-side cookies');
      }

      return token;
    }

    const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
    const token = match ? decodeURIComponent(match[1]) : null;

    if (!token) {
      secureLog('warn', '[API] No access token found in client-side cookies');
    }

    return token;
  } catch (error) {
    secureLog('error', '[API] Error retrieving authentication token', error);
    return null;
  }
}

/**
 * Clear authentication token from cookies
 */
function clearToken(): void {
  if (typeof window !== 'undefined') {
    document.cookie = `${COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
}

/**
 * Build URL with query parameters
 */
function createUrl(endpoint: string, params?: UrlParams): string {
  const url = new URL(endpoint, API_CONFIG.BASE_URL);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach(v => url.searchParams.append(`${key}[]`, String(v)));
        } else {
          url.searchParams.append(key, String(value));
        }
      }
    });
  }

  return url.toString();
}

/**
 * Create AbortController with timeout
 */
function createAbortController(timeout: number): AbortController {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeout);

  // Clear timeout if request completes normally
  controller.signal.addEventListener('abort', () => {
    clearTimeout(timeoutId);
  });

  return controller;
}

/**
 * Validate endpoint string
 */
function validateEndpoint(endpoint: string): void {
  if (!endpoint || typeof endpoint !== 'string') {
    throw new Error('Invalid API endpoint');
  }
}

/**
 * Prepare request headers
 */
function prepareHeaders(body: unknown, existingHeaders?: HeadersInit): Record<string, string> {
  const headers: Record<string, string> = {
    ...(existingHeaders as Record<string, string>),
  };

  const isFormData = body instanceof FormData;

  if (isFormData) {
    delete headers['Content-Type'];
  } else if (body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return headers;
}

/**
 * Add authentication header if needed
 */
async function addAuthHeader(endpoint: string, headers: Record<string, string>): Promise<void> {
  const token = await getToken();

  if (token && !endpoint.startsWith(AUTH_ENDPOINT_PREFIX)) {
    headers['Authorization'] = `Bearer ${token}`;
  }
}

/**
 * Sanitize endpoint for logging
 */
function sanitizeEndpoint(endpoint: string): string {
  return endpoint.replace(API_CONFIG.BASE_URL, '');
}

/**
 * Handle authentication errors
 */
function handleAuthError(): never {
  secureLog('warn', '[API] Unauthorized request - redirecting to login');
  clearToken();
  const error = new Error('Unauthorized') as ApiError;
  throw error;
}

/**
 * Parse JSON response with error handling
 */
async function parseJsonResponse<T>(response: Response): Promise<T> {
  try {
    const data: unknown = await response.json();
    return data as T;
  } catch (parseError) {
    secureLog('error', '[API] Failed to parse response JSON', parseError);
    throw new Error('Invalid response format') as ApiError;
  }
}

/**
 * Handle request errors
 */
function handleRequestError(error: unknown, endpoint: string, timeout: number): never {
  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      secureLog('warn', '[API] Request timeout', {
        endpoint: sanitizeEndpoint(endpoint),
        timeout,
      });
      throw new Error('Request timeout') as ApiError;
    }

    if (error.message === 'Unauthorized') {
      throw error;
    }
  }

  secureLog('error', '[API] Request failed', {
    endpoint: sanitizeEndpoint(endpoint),
    error: error instanceof Error ? error.message : 'Unknown error',
  });

  throw error;
}

/**
 * Execute secure API request with fetch
 */
async function executeRequest<T>(
  endpoint: string,
  method: string,
  body?: BodyInit,
  params?: UrlParams,
  opts?: Omit<FetchOptions, 'body' | 'params' | 'method'>,
): Promise<ApiResponse<T>> {
  validateEndpoint(endpoint);

  const { retryOnUnauthorized = false, timeout = API_CONFIG.REQUEST_TIMEOUT, ...init } = opts || {};

  // During org switch we block normal requests to prevent racing against cookie rotation.
  // Auth endpoints must remain callable (e.g. logout) and org switch uses direct fetch.
  if (!endpoint.includes('/api/auth/')) {
    await waitForAuthStable();
  }

  const headers = prepareHeaders(body, init.headers);
  await addAuthHeader(endpoint, headers);

  const controller = createAbortController(timeout);
  const url = createUrl(endpoint, params);

  try {
    secureLog('log', '[API] Making request', {
      method,
      endpoint: sanitizeEndpoint(endpoint),
      hasAuth: !!headers['Authorization'],
    });

    const response = await fetch(url, {
      ...init,
      method,
      body,
      credentials: 'include',
      headers,
      signal: controller.signal,
    });

    secureLog('log', '[API] Response received', {
      status: response.status,
      ok: response.ok,
      endpoint: sanitizeEndpoint(endpoint),
    });

    if (response.status === 401 && !retryOnUnauthorized) {
      handleAuthError();
    }

    const data = await parseJsonResponse<T>(response);

    return {
      success: response.ok,
      data,
      message: response.ok ? undefined : `API error ${response.status}`,
      status: response.status,
    };
  } catch (error) {
    handleRequestError(error, endpoint, timeout);
  }
}

/**
 * Extract params from opts, preferring urlParams if provided
 */
function extractParams(
  urlParams?: UrlParams,
  opts?: Omit<FetchOptions, 'body' | 'params'>,
): UrlParams | undefined {
  if (urlParams) return urlParams;

  const { params: optsParams } = (opts || {}) as FetchOptions;
  return optsParams;
}

/**
 * Prepare request body
 */
function prepareBody(payload?: unknown): BodyInit | undefined {
  if (!payload) return undefined;

  if (payload instanceof FormData) {
    return payload;
  }

  return JSON.stringify(payload);
}

/**
 * Secure API client with typed methods
 * Supports URL parameters via dedicated urlParams parameter or via opts.params
 * If both are provided, urlParams takes precedence
 */
export const api = {
  get: <T>(endpoint: string, urlParams?: UrlParams, opts?: Omit<FetchOptions, 'body' | 'params'>) =>
    executeRequest<T>(endpoint, HTTP_METHODS.GET, undefined, extractParams(urlParams, opts), opts),

  post: <T>(
    endpoint: string,
    payload?: unknown,
    urlParams?: UrlParams,
    opts?: Omit<FetchOptions, 'body' | 'params'>,
  ) => {
    const body = prepareBody(payload);
    const headers = prepareHeaders(payload, opts?.headers);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { headers: _, ...restOpts } = opts || {};

    return executeRequest<T>(endpoint, HTTP_METHODS.POST, body, extractParams(urlParams, opts), {
      ...restOpts,
      headers,
    });
  },

  put: <T>(
    endpoint: string,
    payload?: unknown,
    urlParams?: UrlParams,
    opts?: Omit<FetchOptions, 'body' | 'params'>,
  ) => {
    const body = prepareBody(payload);
    const headers = prepareHeaders(payload, opts?.headers);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { headers: _, ...restOpts } = opts || {};

    return executeRequest<T>(endpoint, HTTP_METHODS.PUT, body, extractParams(urlParams, opts), {
      ...restOpts,
      headers,
    });
  },

  patch: <T>(
    endpoint: string,
    payload?: unknown,
    urlParams?: UrlParams,
    opts?: Omit<FetchOptions, 'body' | 'params'>,
  ) => {
    const body = prepareBody(payload);
    const headers = prepareHeaders(payload, opts?.headers);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { headers: _, ...restOpts } = opts || {};

    return executeRequest<T>(endpoint, HTTP_METHODS.PATCH, body, extractParams(urlParams, opts), {
      ...restOpts,
      headers,
    });
  },

  delete: <T>(
    endpoint: string,
    urlParams?: UrlParams,
    opts?: Omit<FetchOptions, 'body' | 'params'>,
  ) =>
    executeRequest<T>(
      endpoint,
      HTTP_METHODS.DELETE,
      undefined,
      extractParams(urlParams, opts),
      opts,
    ),
};

export default api;
