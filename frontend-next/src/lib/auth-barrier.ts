/**
 * Global auth barrier for coordinating request ordering during sensitive auth transitions
 * (e.g. switching organization, rotating session cookies).
 *
 * Goal: block normal API requests while allowing the org-switch sequence itself to proceed.
 */
type Deferred = {
  promise: Promise<void>;
  resolve: () => void;
};

function createDeferred(): Deferred {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

let barrier: Deferred | null = null;
let bypassDepth = 0;

export function isAuthBarrierActive(): boolean {
  return Boolean(barrier);
}

/**
 * Wait until auth state is stable.
 * - If a barrier is active, this waits until it is released.
 * - If running inside an allowed bypass section, it resolves immediately.
 */
export async function waitForAuthStable(): Promise<void> {
  if (bypassDepth > 0) return;
  if (!barrier) return;
  await barrier.promise;
}

/**
 * Run a function while temporarily bypassing the barrier wait.
 * Use this inside the org-switch sequence to allow required auth calls to run.
 */
export async function withAuthBarrierBypass<T>(fn: () => Promise<T>): Promise<T> {
  bypassDepth += 1;
  try {
    return await fn();
  } finally {
    bypassDepth = Math.max(0, bypassDepth - 1);
  }
}

/**
 * Activate the barrier for the duration of the provided function.
 * All normal requests should wait until it completes.
 */
export async function runWithAuthBarrier<T>(fn: () => Promise<T>): Promise<T> {
  const isOuter = !barrier;
  if (isOuter) {
    barrier = createDeferred();
  }

  try {
    // Org switch needs to run while other requests are blocked.
    return await withAuthBarrierBypass(fn);
  } finally {
    if (isOuter && barrier) {
      barrier.resolve();
      barrier = null;
    }
  }
}
