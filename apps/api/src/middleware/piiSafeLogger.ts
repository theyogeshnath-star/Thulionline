import type { MiddlewareHandler } from 'hono';
import type { HonoAppEnv } from '../lib/workerTypes';

/**
 * Logs only safe request metadata (method, path, status, durationMs, requestId).
 * Never logs request bodies, cookies, authorization headers, or PII.
 */
export const piiSafeLoggerMiddleware: MiddlewareHandler<HonoAppEnv> = async (c, next) => {
  const start = Date.now();
  await next();
  const durationMs = Date.now() - start;
  const reqId = c.get('requestId');
  const safePath = c.req.path.replace(/\/track\/[^/]+$/, '/track/[REDACTED]');
  console.log(
    JSON.stringify({
      requestId: reqId,
      method: c.req.method,
      path: safePath,
      status: c.res.status,
      durationMs,
    }),
  );
};
