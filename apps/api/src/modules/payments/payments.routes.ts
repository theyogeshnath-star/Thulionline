import { Hono } from 'hono';
import { z } from 'zod';
import { AppError } from '../../lib/errors';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { requireAdminAuth, requireCsrf } from '../authentication';
import {
  initiateOrderRefund,
  initiatePaytmPayment,
  processPaytmCallback,
  reconcilePaytmPayment,
} from './payments.service';

const initiateSchema = z.object({
  orderId: z.string().trim().min(1),
});

const callbackSchema = z.object({
  orderId: z.string().trim().min(1),
  txnId: z.string().trim().min(4),
  status: z.enum(['TXN_SUCCESS', 'TXN_FAILURE', 'PENDING']),
  amountPaise: z.number().int().positive(),
  checksum: z.string().trim().min(16),
});

export function createPaymentRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.post('/paytm/initiate', async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = initiateSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Valid orderId is required.');
    }

    const origin = new URL(c.req.url).origin;
    const initiated = await initiatePaytmPayment(
      c.env.DB,
      c.get('envConfig'),
      c.env,
      parsed.data.orderId,
      origin,
    );
    return c.json(initiated);
  });

  router.post('/paytm/callback', async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = callbackSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid Paytm callback payload.', {
        issues: parsed.error.issues,
      });
    }

    const result = await processPaytmCallback(
      c.env.DB,
      c.get('envConfig'),
      c.env,
      parsed.data,
    );
    return c.json(result);
  });

  router.post('/paytm/reconcile/:orderId', requireAdminAuth, requireCsrf, async (c) => {
    const admin = c.get('adminUser')!;
    const order = await reconcilePaytmPayment(
      c.env.DB,
      c.get('envConfig'),
      c.env,
      c.req.param('orderId'),
      admin.id,
    );
    return c.json(order);
  });

  router.post('/refund/:orderId', requireAdminAuth, requireCsrf, async (c) => {
    const result = await initiateOrderRefund(
      c.env.DB,
      c.get('envConfig'),
      c.env,
      c.req.param('orderId'),
    );
    return c.json(result);
  });

  return router;
}
