import type { MiddlewareHandler } from 'hono';
import { validateWorkerEnv } from '../config/env';
import type { HonoAppEnv } from '../lib/workerTypes';

export const requestContextMiddleware: MiddlewareHandler<HonoAppEnv> = async (c, next) => {
  const reqId = c.req.header('x-request-id') ?? crypto.randomUUID();
  c.set('requestId', reqId);
  c.set('envConfig', validateWorkerEnv(c.env));
  c.header('X-Request-Id', reqId);
  await next();
};
