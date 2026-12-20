import { Hono } from 'hono';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { createRateLimiter } from '../../middleware/rateLimit';
import { getPublicTrackingByToken } from './tracking.service';

export function createTrackingRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.use(
    '*',
    createRateLimiter({
      keyPrefix: 'tracking',
      maxRequests: 30,
      windowMs: 60_000,
    }),
  );

  router.get('/track/:token', async (c) => {
    const tracking = await getPublicTrackingByToken(c.env.DB, c.req.param('token'));
    return c.json(tracking);
  });

  return router;
}
