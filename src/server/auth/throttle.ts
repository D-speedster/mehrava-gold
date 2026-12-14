/**
 * In-memory login throttle: after MAX_FAILURES failed attempts for the same key within WINDOW_MS,
 * further attempts are refused until the window passes. Per server process (enough for one server).
 */
export const MAX_FAILURES = 5;
export const WINDOW_MS = 15 * 60_000;

const failures = new Map<string, number[]>();

function recent(key: string, now: number): number[] {
  const list = (failures.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length) failures.set(key, list);
  else failures.delete(key);
  return list;
}

/** Milliseconds until the key may try again, or 0 if allowed now. */
export function retryAfterMs(key: string, now = Date.now()): number {
  const list = recent(key, now);
  return list.length < MAX_FAILURES ? 0 : WINDOW_MS - (now - list[0]);
}

export function recordFailure(key: string, now = Date.now()): void {
  failures.set(key, [...recent(key, now), now]);
}

export function clearFailures(key: string): void {
  failures.delete(key);
}
