import type { OrderSummaryDto, PaytmInitiateDto } from '@thuli/types';
import {
  createPaytmAdapter,
  type PaytmCallbackPayload,
} from './paytmAdapter';
import type { ValidatedWorkerEnv } from '../../config/env';
import { AppError } from '../../lib/errors';
import type { WorkerBindings } from '../../lib/workerTypes';
import { applyGatewayPaymentOutcome, getAdminOrder } from '../orders';
import {
  findOrderInternalIdForPaymentRepo,
  recordPaymentEventIfNewRepo,
} from './payments.repository';

function buildAdapter(envConfig: ValidatedWorkerEnv, bindings: WorkerBindings) {
  return createPaytmAdapter({
    mode: envConfig.paytmMode,
    ...(bindings.PAYTM_MID ? { mid: bindings.PAYTM_MID } : {}),
    ...(bindings.PAYTM_MERCHANT_KEY ? { merchantKey: bindings.PAYTM_MERCHANT_KEY } : {}),
  });
}

export async function initiatePaytmPayment(
  db: D1Database,
  envConfig: ValidatedWorkerEnv,
  bindings: WorkerBindings,
  orderIdOrNumber: string,
  origin: string,
): Promise<PaytmInitiateDto> {
  const order = await getAdminOrder(db, orderIdOrNumber);
  if (order.paymentMethod !== 'paytm_gateway') {
    throw new AppError(400, 'INVALID_PAYMENT_METHOD', 'Order is not configured for Paytm PG.');
  }

  const adapter = buildAdapter(envConfig, bindings);
  const callbackUrl = `${origin}/api/v1/payments/paytm/callback`;
  const initiated = await adapter.initiateTransaction({
    orderId: order.orderId,
    amountPaise: order.totalPaise,
    callbackUrl,
  });

  return {
    orderId: order.orderId,
    txnToken: initiated.txnToken,
    amountPaise: order.totalPaise,
    mode: adapter.mode,
    callbackUrl,
  };
}

export async function processPaytmCallback(
  db: D1Database,
  envConfig: ValidatedWorkerEnv,
  bindings: WorkerBindings,
  payload: PaytmCallbackPayload,
): Promise<{ duplicate: boolean; order: OrderSummaryDto }> {
  const adapter = buildAdapter(envConfig, bindings);
  const isValid = await adapter.verifyChecksum(payload);
  if (!isValid) {
    throw new AppError(401, 'INVALID_PAYTM_CHECKSUM', 'Paytm callback checksum verification failed.');
  }

  const order = await getAdminOrder(db, payload.orderId);
  if (payload.amountPaise !== order.totalPaise) {
    throw new AppError(
      409,
      'AMOUNT_MISMATCH',
      `Callback amount (${payload.amountPaise}) does not match order total (${order.totalPaise}).`,
    );
  }

  const internalId = await findOrderInternalIdForPaymentRepo(db, payload.orderId);
  if (!internalId) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${payload.orderId} not found.`);
  }

  const isNewEvent = await recordPaymentEventIfNewRepo(db, {
    orderId: internalId,
    providerEventId: payload.txnId,
    eventType: payload.status,
    payloadJson: JSON.stringify(payload),
  });

  if (!isNewEvent) {
    return { duplicate: true, order };
  }

  if (payload.status === 'PENDING') {
    return { duplicate: false, order };
  }

  const outcome = payload.status === 'TXN_SUCCESS' ? 'paid_verified' : 'failed';
  const updated = await applyGatewayPaymentOutcome(
    db,
    payload.orderId,
    outcome,
    `paytm_${adapter.mode}`,
  );
  return { duplicate: false, order: updated };
}

export async function reconcilePaytmPayment(
  db: D1Database,
  envConfig: ValidatedWorkerEnv,
  bindings: WorkerBindings,
  orderIdOrNumber: string,
  actorId: string,
): Promise<OrderSummaryDto> {
  const order = await getAdminOrder(db, orderIdOrNumber);
  if (order.paymentStatus === 'paid_verified') {
    return order;
  }

  const adapter = buildAdapter(envConfig, bindings);
  const statusResult = await adapter.fetchTransactionStatus(order.orderId, order.totalPaise);
  if (statusResult.status === 'PENDING') {
    return order;
  }

  const outcome = statusResult.status === 'TXN_SUCCESS' ? 'paid_verified' : 'failed';
  return applyGatewayPaymentOutcome(db, order.orderId, outcome, actorId);
}

export async function initiateOrderRefund(
  db: D1Database,
  envConfig: ValidatedWorkerEnv,
  bindings: WorkerBindings,
  orderIdOrNumber: string,
): Promise<{ refundId: string; status: string; amountPaise: number }> {
  const order = await getAdminOrder(db, orderIdOrNumber);
  if (order.paymentStatus !== 'paid_verified') {
    throw new AppError(
      409,
      'REFUND_NOT_ELIGIBLE',
      'Only paid_verified orders are eligible for refund initiation.',
    );
  }
  const adapter = buildAdapter(envConfig, bindings);
  return adapter.initiateRefund(
    order.orderId,
    order.utrReference ?? order.orderId,
    order.totalPaise,
  );
}
