/**
 * Schedules non-critical background work during browser idle time with a guaranteed
 * timeout fallback, returning a disposer that cancels pending execution.
 */
export function scheduleWhenIdle(callback: () => void, timeoutMs: number): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const idleScheduler = window.requestIdleCallback;

  if (idleScheduler) {
    const idleId = idleScheduler(callback, { timeout: timeoutMs });

    return () => {
      window.cancelIdleCallback?.(idleId);
    };
  }

  const timerId = globalThis.setTimeout(callback, Math.min(timeoutMs, 1100));

  return () => {
    globalThis.clearTimeout(timerId);
  };
}
