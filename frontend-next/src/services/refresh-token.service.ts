import { waitForAuthStable } from '@/lib/auth-barrier';

type RefreshResult = { success: boolean; data: unknown };

// Serialize refresh operations to avoid concurrent cookie mutations (Safari is especially sensitive).
let refreshQueue: Promise<unknown> = Promise.resolve();

async function enqueueRefresh<T>(fn: () => Promise<T>): Promise<T> {
  const task = refreshQueue.then(fn, fn);
  // Keep the queue alive even if a refresh fails.
  refreshQueue = task.catch(() => undefined);
  return task;
}

export async function refreshToken(): Promise<RefreshResult> {
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
    return { success: true, data: {} };
  }

  // Do not refresh while org switch is active; wait for it to complete.
  await waitForAuthStable();

  return enqueueRefresh(async () => {
    const res = await fetch('/api/auth/refresh_token', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!res.ok) {
      return { success: false, data: null };
    }

    const data: unknown = await res.json();
    return { success: true, data };
  });
}

/**
 * Switch server-side organization context (cookie/session) via refresh_token endpoint.
 * Intentionally does NOT wait on the auth barrier because it is executed *inside* the barrier.
 */
export async function refreshOrganization(organization_id: string): Promise<void> {
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
    return;
  }

  await enqueueRefresh(async () => {
    const res = await fetch('/api/auth/refresh_token', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organization_id }),
    });

    if (!res.ok) {
      const errorData: unknown = await res.json();
      const message =
        errorData && typeof errorData === 'object' && 'message' in errorData
          ? (() => {
              const m = (errorData as { message?: unknown }).message;
              return typeof m === 'string' ? m : '';
            })()
          : '';
      throw new Error(message || 'Failed to refresh organization');
    }
  });
}
