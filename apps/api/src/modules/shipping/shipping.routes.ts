import { shippingQuoteSchema } from '@thuli/schemas';
import { Hono } from 'hono';
import { z } from 'zod';
import { AppError } from '../../lib/errors';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { requireAdminAuth, requireCsrf } from '../authentication';
import {
  calculateShippingQuote,
  listWeightSlabsAdmin,
  updateWeightSlabAdmin,
} from './shipping.service';

const updateSlabSchema = z.object({
  ratePaise: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  note: z.string().trim().min(2).max(160).optional(),
});

export function createShippingRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.post('/quote', async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = shippingQuoteSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid shipping quote request.', {
        issues: parsed.error.issues,
      });
    }

    const d = parsed.data;
    const quote = await calculateShippingQuote(c.env.DB, {
      productId: d.productId,
      quantity: d.quantity,
      pinCode: d.pinCode,
      state: d.state,
      ...(d.bundleId ? { bundleId: d.bundleId } : {}),
      ...(d.items ? { items: d.items } : {}),
    });
    return c.json(quote);
  });

  router.get('/admin/slabs', requireAdminAuth, async (c) => {
    const weightSlabs = await listWeightSlabsAdmin(c.env.DB);
    return c.json({
      activeFlatSlab: {
        id: 'slab_tn_1_2',
        region: 'Tamil Nadu (600001-649999)',
        minBottles: 1,
        maxBottles: 2,
        ratePaise: 6000,
        isActive: true,
      },
      proposedWeightSlabs: weightSlabs,
    });
  });

  router.patch('/admin/slabs/:id', requireAdminAuth, requireCsrf, async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = updateSlabSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid shipping slab update.');
    }
    const admin = c.get('adminUser')!;
    const d = parsed.data;
    const weightSlabs = await updateWeightSlabAdmin(
      c.env.DB,
      c.req.param('id'),
      {
        ...(d.ratePaise !== undefined ? { ratePaise: d.ratePaise } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(d.note !== undefined ? { note: d.note } : {}),
      },
      admin.id,
    );
    return c.json({ proposedWeightSlabs: weightSlabs });
  });

  return router;
}
