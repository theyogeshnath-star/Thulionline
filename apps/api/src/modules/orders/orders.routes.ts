import {
  cancelOrderSchema,
  createOrderSchema,
  dispatchOrderSchema,
  simulatePaymentSchema,
  verifyUpiSchema,
} from '@thuli/schemas';
import { Hono } from 'hono';
import { AppError } from '../../lib/errors';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { requireAdminAuth, requireCsrf } from '../authentication';
import {
  cancelAdminOrder,
  createOrder,
  dispatchOrder,
  getAdminOrder,
  listAdminOrders,
  listAuditLogAdmin,
  packOrder,
  simulatePayment,
  verifyDirectUpiPayment,
} from './orders.service';

export function createPublicOrderRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.post('/', async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid order request.', {
        issues: parsed.error.issues,
      });
    }

    const d = parsed.data;
    const order = await createOrder(c.env.DB, {
      customerName: d.customerName,
      mobile: d.mobile,
      addressLine: d.addressLine,
      city: d.city,
      state: d.state,
      pinCode: d.pinCode,
      quantity: d.quantity,
      paymentMethod: d.paymentMethod,
      ...(d.email !== undefined ? { email: d.email } : {}),
      ...(d.bundleId !== undefined ? { bundleId: d.bundleId } : {}),
      ...(d.items !== undefined ? { items: d.items } : {}),
      ...(d.whatsAppConsent !== undefined ? { whatsAppConsent: d.whatsAppConsent } : {}),
      ...(d.utrReference !== undefined ? { utrReference: d.utrReference } : {}),
      ...(d.idempotencyKey !== undefined ? { idempotencyKey: d.idempotencyKey } : {}),
    });
    return c.json(order, 201);
  });

  router.post('/:orderId/simulate-payment', async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = simulatePaymentSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid payment simulation payload.', {
        issues: parsed.error.issues,
      });
    }

    const envConfig = c.get('envConfig');
    const order = await simulatePayment(
      c.env.DB,
      envConfig,
      c.req.param('orderId'),
      parsed.data.outcome,
    );
    return c.json(order);
  });

  return router;
}

export function createAdminOrderRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.use('*', requireAdminAuth);

  router.get('/', async (c) => {
    const paymentStatus = c.req.query('paymentStatus');
    const fulfillmentStatus = c.req.query('fulfillmentStatus');
    const orders = await listAdminOrders(c.env.DB, {
      ...(paymentStatus ? { paymentStatus } : {}),
      ...(fulfillmentStatus ? { fulfillmentStatus } : {}),
    });
    return c.json({ orders });
  });

  router.get('/:id', async (c) => {
    const order = await getAdminOrder(c.env.DB, c.req.param('id'));
    return c.json(order);
  });

  router.post('/:id/verify-upi', requireCsrf, async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = verifyUpiSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid UPI verification payload.', {
        issues: parsed.error.issues,
      });
    }
    const admin = c.get('adminUser')!;
    const order = await verifyDirectUpiPayment(
      c.env.DB,
      c.req.param('id'),
      parsed.data,
      admin.id,
    );
    return c.json(order);
  });

  router.post('/:id/pack', requireCsrf, async (c) => {
    const admin = c.get('adminUser')!;
    const order = await packOrder(c.env.DB, c.req.param('id'), admin.id);
    return c.json(order);
  });

  router.post('/:id/dispatch', requireCsrf, async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = dispatchOrderSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid dispatch payload.', {
        issues: parsed.error.issues,
      });
    }
    const admin = c.get('adminUser')!;
    const d = parsed.data;
    const order = await dispatchOrder(
      c.env.DB,
      c.req.param('id'),
      {
        courierName: d.courierName,
        courierTrackingId: d.courierTrackingId,
        ...(d.courierTrackingUrl !== undefined ? { courierTrackingUrl: d.courierTrackingUrl } : {}),
      },
      admin.id,
    );
    return c.json(order);
  });

  router.post('/:id/cancel', requireCsrf, async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = cancelOrderSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Cancellation reason is required.', {
        issues: parsed.error.issues,
      });
    }
    const admin = c.get('adminUser')!;
    const order = await cancelAdminOrder(
      c.env.DB,
      c.req.param('id'),
      parsed.data.reason,
      admin.id,
    );
    return c.json(order);
  });

  router.get('/audit/log', async (c) => {
    const entries = await listAuditLogAdmin(c.env.DB);
    return c.json({ entries });
  });

  return router;
}
