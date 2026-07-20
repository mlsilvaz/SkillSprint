type RateLimitEntry = { count: number; resetAt: number };

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

const entries = new Map<string, RateLimitEntry>();

export function checkInMemoryRateLimit(key: string, now = Date.now(), limit = 5, windowMs = 60_000): RateLimitResult {
  const current = entries.get(key);
  if (!current || current.resetAt <= now) {
    entries.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }
  if (current.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }
  current.count += 1;
  return { allowed: true };
}

export function clearInMemoryRateLimit() {
  entries.clear();
}
