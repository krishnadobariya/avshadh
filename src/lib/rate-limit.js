const store = new Map();

/**
 * Sliding-window in-memory rate limiter for Server Actions and Route Handlers.
 */
export function checkRateLimit(key, { limit = 20, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const entry = store.get(key) || { timestamps: [] };
  const recent = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (recent.length >= limit) {
    store.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });
  return { allowed: true, remaining: limit - recent.length };
}
