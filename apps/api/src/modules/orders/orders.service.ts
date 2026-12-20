import type { AuditLogEntryDto, CreateOrderRequest, OrderSummaryDto } from '@thuli/types';
import type { ValidatedWorkerEnv } from '../../config/env';
import { generateRandomHex } from '../../lib/crypto';
import { AppError } from '../../lib/errors';
import {
  adjustStock,
  commitReservation,
  releaseReservation,
  reserveStockAtomic,
} from '../inventory';
import { resolveOrderLinesPricing } from '../products';
import { calculateShippingQuote } from '../shipping';
import {
  cancelOrderRepo,
  deleteOrderOnReservationFailureRepo,
  dispatchOrderRepo,
  findOrderByIdempotencyKeyRepo,
  findOrderInternalIdRepo,
  findOrderSummaryRepo,
  insertOrderGraphRepo,
  listAdminOrdersRepo,
  listAuditLogRepo,
  markPaymentFailedRepo,
  markPaymentVerifiedRepo,
  packOrderRepo,
  updateUtrReferenceRepo,
} from './orders.repository';

export async function createOrder(
  db: D1Database,
  input: CreateOrderRequest,
): Promise<OrderSummaryDto> {
  if (input.idempotencyKey) {
    const existing = await findOrderByIdempotencyKeyRepo(db, input.idempotencyKey);
    if (existing) {
      return existing;
    }
  }

  const pricing = await resolveOrderLinesPricing(db, {
    quantity: input.quantity,
    ...(input.bundleId ? { bundleId: input.bundleId } : {}),
    ...(input.items ? { items: input.items } : {}),
  });

  const quote = await calculateShippingQuote(db, {
    productId: pricing.productId,
    quantity: input.quantity,
    ...(input.bundleId ? { bundleId: input.bundleId } : {}),
    ...(input.items ? { items: input.items } : {}),
    pinCode: input.pinCode,
    state: input.state,
  });

  if (!quote.serviceable || quote.shippingPaise === null || quote.totalPaise === null) {
    throw new AppError(400, 'UNSERVICEABLE_ORDER', quote.message);
  }

  const orderId = `ord_${generateRandomHex(8)}`;
  const orderNumber = `AA-${generateRandomHex(4).toUpperCase()}`;
  const trackingToken = `trk_${generateRandomHex(12)}`;
  const paymentStatus =
    input.paymentMethod === 'direct_upi' ? 'awaiting_verification' : 'awaiting_payment';

  await insertOrderGraphRepo(db, {
    id: orderId,
    orderNumber,
    trackingToken,
    idempotencyKey: input.idempotencyKey ?? null,
    lines: pricing.lines,
    totalBottles: pricing.totalPhysicalBottles,
    subtotalPaise: pricing.subtotalPaise,
    shippingPaise: quote.shippingPaise,
    totalPaise: quote.totalPaise,
    paymentMethod: input.paymentMethod,
    paymentStatus,
    utrReference: input.utrReference?.trim() ? input.utrReference.trim() : null,
    customerName: input.customerName.trim(),
    mobile: input.mobile.trim(),
    email: input.email?.trim() ? input.email.trim() : null,
    addressLine: input.addressLine.trim(),
    city: input.city.trim(),
    state: input.state,
    pinCode: input.pinCode.trim(),
    whatsAppConsent: Boolean(input.whatsAppConsent),
  });

  try {
    await reserveStockAtomic(db, {
      productId: pricing.productId,
      orderId,
      quantity: pricing.totalPhysicalBottles,
      ttlMinutes: 15,
    });
  } catch (error) {
    await deleteOrderOnReservationFailureRepo(db, orderId);
    throw error;
  }

  const created = await findOrderSummaryRepo(db, orderId);
  if (!created) {
    throw new AppError(500, 'ORDER_READBACK_FAILED', 'Order was created but could not be loaded.');
  }
  return created;
}

export async function simulatePayment(
  db: D1Database,
  envConfig: ValidatedWorkerEnv,
  orderIdOrNumber: string,
  outcome: 'paid_verified' | 'failed',
): Promise<OrderSummaryDto> {
  if (!envConfig.allowMockPayments || envConfig.appEnv !== 'local') {
    throw new AppError(
      403,
      'MOCK_PAYMENTS_DISABLED',
      'Simulated payments are only permitted in local development.',
    );
  }

  const internal = await findOrderInternalIdRepo(db, orderIdOrNumber);
  const current = await findOrderSummaryRepo(db, orderIdOrNumber);
  if (!internal || !current) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${orderIdOrNumber} not found.`);
  }

  if (current.paymentStatus === 'paid_verified') {
    return current;
  }

  if (outcome === 'paid_verified') {
    try {
      await commitReservation(db, internal.id);
    } catch {
      // Delayed payment after reservation expiry: attempt atomic re-reservation before committing
      try {
        await reserveStockAtomic(db, {
          productId: 'prod_authentic_aroma_100ml',
          orderId: internal.id,
          quantity: current.quantity,
          ttlMinutes: 15,
        });
        await commitReservation(db, internal.id);
      } catch {
        throw new AppError(
          409,
          'DELAYED_PAYMENT_OUT_OF_STOCK',
          'Delayed payment received after reservation expired and stock is now exhausted; manual refund required.',
        );
      }
    }
    await markPaymentVerifiedRepo(db, {
      orderId: internal.id,
      orderNumber: internal.orderNumber,
      actorType: 'system',
      actorId: 'mock_payment',
    });
  } else {
    await releaseReservation(db, internal.id, 'Simulated payment failure');
    await markPaymentFailedRepo(db, {
      orderId: internal.id,
      actorId: 'mock_payment',
    });
  }

  const updated = await findOrderSummaryRepo(db, internal.id);
  if (!updated) {
    throw new AppError(500, 'ORDER_READBACK_FAILED', 'Order could not be reloaded.');
  }
  return updated;
}

export async function listAdminOrders(
  db: D1Database,
  filters?: { paymentStatus?: string; fulfillmentStatus?: string },
): Promise<OrderSummaryDto[]> {
  return listAdminOrdersRepo(db, filters);
}

export async function getAdminOrder(
  db: D1Database,
  orderIdOrNumber: string,
): Promise<OrderSummaryDto> {
  const order = await findOrderSummaryRepo(db, orderIdOrNumber);
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${orderIdOrNumber} not found.`);
  }
  return order;
}

export async function verifyDirectUpiPayment(
  db: D1Database,
  orderIdOrNumber: string,
  params: { utrReference: string; amountConfirmedPaise: number },
  actorId: string,
): Promise<OrderSummaryDto> {
  const internal = await findOrderInternalIdRepo(db, orderIdOrNumber);
  const current = await findOrderSummaryRepo(db, orderIdOrNumber);
  if (!internal || !current) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${orderIdOrNumber} not found.`);
  }

  if (params.amountConfirmedPaise !== current.totalPaise) {
    throw new AppError(
      409,
      'AMOUNT_MISMATCH',
      `Confirmed amount (${params.amountConfirmedPaise}) does not match order total (${current.totalPaise}).`,
    );
  }

  if (current.paymentStatus === 'paid_verified') {
    return current;
  }

  await updateUtrReferenceRepo(db, {
    orderId: internal.id,
    utrReference: params.utrReference.trim(),
  });
  await commitReservation(db, internal.id);
  await markPaymentVerifiedRepo(db, {
    orderId: internal.id,
    orderNumber: internal.orderNumber,
    actorType: 'admin',
    actorId,
  });

  const updated = await findOrderSummaryRepo(db, internal.id);
  if (!updated) {
    throw new AppError(500, 'ORDER_READBACK_FAILED', 'Order could not be reloaded.');
  }
  return updated;
}

export async function packOrder(
  db: D1Database,
  orderIdOrNumber: string,
  actorId: string,
): Promise<OrderSummaryDto> {
  const internal = await findOrderInternalIdRepo(db, orderIdOrNumber);
  if (!internal) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${orderIdOrNumber} not found.`);
  }

  await packOrderRepo(db, { orderId: internal.id, actorId });
  const updated = await findOrderSummaryRepo(db, internal.id);
  if (!updated) {
    throw new AppError(500, 'ORDER_READBACK_FAILED', 'Order could not be reloaded.');
  }
  return updated;
}

export async function dispatchOrder(
  db: D1Database,
  orderIdOrNumber: string,
  params: { courierName: string; courierTrackingId: string; courierTrackingUrl?: string },
  actorId: string,
): Promise<OrderSummaryDto> {
  const internal = await findOrderInternalIdRepo(db, orderIdOrNumber);
  if (!internal) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${orderIdOrNumber} not found.`);
  }

  await dispatchOrderRepo(db, {
    orderId: internal.id,
    courierName: params.courierName.trim(),
    courierTrackingId: params.courierTrackingId.trim(),
    courierTrackingUrl: params.courierTrackingUrl?.trim()
      ? params.courierTrackingUrl.trim()
      : null,
    actorId,
  });

  const updated = await findOrderSummaryRepo(db, internal.id);
  if (!updated) {
    throw new AppError(500, 'ORDER_READBACK_FAILED', 'Order could not be reloaded.');
  }
  return updated;
}

export async function cancelAdminOrder(
  db: D1Database,
  orderIdOrNumber: string,
  reason: string,
  actorId: string,
): Promise<OrderSummaryDto> {
  const internal = await findOrderInternalIdRepo(db, orderIdOrNumber);
  const current = await findOrderSummaryRepo(db, orderIdOrNumber);
  if (!internal || !current) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${orderIdOrNumber} not found.`);
  }

  await cancelOrderRepo(db, {
    orderId: internal.id,
    reason: reason.trim(),
    actorId,
  });

  if (current.paymentStatus === 'paid_verified') {
    await adjustStock(db, {
      productId: 'prod_authentic_aroma_100ml',
      delta: current.quantity,
      reason: `Order ${internal.orderNumber} cancelled: ${reason.trim()}`,
      actorId,
    });
  } else {
    await releaseReservation(db, internal.id, `Order cancelled: ${reason.trim()}`);
  }

  const updated = await findOrderSummaryRepo(db, internal.id);
  if (!updated) {
    throw new AppError(500, 'ORDER_READBACK_FAILED', 'Order could not be reloaded.');
  }
  return updated;
}

export async function applyGatewayPaymentOutcome(
  db: D1Database,
  orderIdOrNumber: string,
  outcome: 'paid_verified' | 'failed',
  actorId: string,
): Promise<OrderSummaryDto> {
  const internal = await findOrderInternalIdRepo(db, orderIdOrNumber);
  const current = await findOrderSummaryRepo(db, orderIdOrNumber);
  if (!internal || !current) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${orderIdOrNumber} not found.`);
  }

  if (current.paymentStatus === 'paid_verified') {
    return current;
  }

  if (outcome === 'paid_verified') {
    await commitReservation(db, internal.id);
    await markPaymentVerifiedRepo(db, {
      orderId: internal.id,
      orderNumber: internal.orderNumber,
      actorType: 'system',
      actorId,
    });
  } else {
    await releaseReservation(db, internal.id, 'Gateway payment failed');
    await markPaymentFailedRepo(db, {
      orderId: internal.id,
      actorId,
    });
  }

  const updated = await findOrderSummaryRepo(db, internal.id);
  if (!updated) {
    throw new AppError(500, 'ORDER_READBACK_FAILED', 'Order could not be reloaded.');
  }
  return updated;
}

export async function listAuditLogAdmin(db: D1Database): Promise<AuditLogEntryDto[]> {
  return listAuditLogRepo(db);
}
