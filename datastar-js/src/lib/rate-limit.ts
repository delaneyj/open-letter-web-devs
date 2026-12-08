import type { Context, Next } from "hono";

/**
 * Simple in-memory sliding-window rate limiter keyed by client IP.
 * Suitable for single-process Bun; not shared across replicas.
 */
export function createRateLimiter(opts: {
  windowMs: number;
  limit: number;
  message?: string;
  /** Return a custom limited response; `null` falls back to plain text. */
  onLimit?: (c: Context) => Response | Promise<Response | null> | null;
}) {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return async (c: Context, next: Next) => {
    // Opportunistic cleanup to avoid unbounded growth.
    if (buckets.size > 10_000) {
      const now = Date.now();
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(key);
      }
    }

    const forwarded = c.req.header("x-forwarded-for");
    const ip =
      (forwarded ? forwarded.split(",")[0]?.trim() : "") || c.req.header("x-real-ip") || "unknown";

    const now = Date.now();
    let bucket = buckets.get(ip);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + opts.windowMs };
      buckets.set(ip, bucket);
    }

    bucket.count += 1;
    if (bucket.count > opts.limit) {
      c.header("Retry-After", String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))));
      const custom = opts.onLimit ? await opts.onLimit(c) : null;
      if (custom) return custom;
      return c.text(opts.message ?? "Too many requests. Please try again later.", 429);
    }

    await next();
  };
}
