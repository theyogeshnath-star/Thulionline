import type { MiddlewareHandler } from 'hono';
import { AppError } from '../lib/errors';
import type { HonoAppEnv } from '../lib/workerTypes';

interface RateLimitOptions {
  readonly windowMs: number;
  readonly maxRequests: number;
  readonly keyPrefix: string;
}

export function createRateLimiter(options: RateLimitOptions): MiddlewareHandler<HonoAppEnv> {
  const buckets = new Map<string, number[]>();

  return async (c, next) => {
    const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for') ?? 'local';
    const key = `${options.keyPrefix}:${ip}`;
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const timestamps = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

    if (timestamps.length >= options.maxRequests) {
      throw new AppError(429, 'RATE_LIMITED', 'Too many requests. Please wait a moment and try again.');
    }

    timestamps.push(now);
    buckets.set(key, timestamps);
    await next();
  };
}
