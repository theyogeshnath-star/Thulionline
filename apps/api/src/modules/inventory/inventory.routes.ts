import { stockAdjustmentSchema } from '@thuli/schemas';
import { Hono } from 'hono';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { requireAdminAuth, requireCsrf } from '../authentication';
import { adjustStock } from './inventory.service';

export function createInventoryRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.post('/admin/stock-adjustment', requireAdminAuth, requireCsrf, async (c) => {
    const body = await c.req.json();
    const parsed = stockAdjustmentSchema.parse(body);
    const admin = c.get('adminUser');
    const result = await adjustStock(c.env.DB, {
      productId: parsed.productId,
      delta: parsed.delta,
      reason: parsed.reason,
      actorId: admin?.id ?? 'unknown',
    });
    return c.json(result);
  });

  return router;
}
