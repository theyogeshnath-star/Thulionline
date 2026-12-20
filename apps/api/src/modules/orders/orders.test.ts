import { describe, expect, it, vi } from 'vitest';
import type { ValidatedWorkerEnv } from '../../config/env';
import { createOrder, simulatePayment, verifyDirectUpiPayment } from './orders.service';

vi.mock('../products', () => ({
  getProductByIdOrSlug: vi.fn(async () => ({
    id: 'prod_authentic_aroma_100ml',
    slug: 'authentic-aroma',
    name: 'Authentic Aroma',
    subtitle: '100 ml Herbal Hair Oil',
    volumeMl: 100,
    pricePaise: 25000,
    stockCount: 50,
    isActive: true,
    disclaimer: 'Traditional topical hair oil.',
  })),
  resolveOrderLinesPricing: vi.fn(async () => ({
    productId: 'prod_authentic_aroma_100ml',
    lines: [],
    totalPhysicalBottles: 1,
    regularTotalPaise: 25000,
    subtotalPaise: 25000,
  })),
}));

vi.mock('../shipping', () => ({
  calculateShippingQuote: vi.fn(async (_db, input: { quantity: number }) => ({
    serviceable: input.quantity <= 2,
    region: 'Tamil Nadu',
    quantity: input.quantity,
    shippingPaise: input.quantity <= 2 ? 6000 : null,
    subtotalPaise: input.quantity * 25000,
    totalPaise: input.quantity <= 2 ? input.quantity * 25000 + 6000 : null,
    rateVersion: 'tn-v1-2026',
    expiresAt: '2026-12-20T00:15:00.000Z',
    message: input.quantity <= 2 ? 'Tamil Nadu standard courier' : 'Blocked 3+ bottles',
  })),
}));

vi.mock('../inventory', () => ({
  reserveStockAtomic: vi.fn(async () => undefined),
  commitReservation: vi.fn(async () => undefined),
  releaseReservation: vi.fn(async () => undefined),
  adjustStock: vi.fn(async () => ({ availableQty: 50 })),
}));

vi.mock('./orders.repository', () => ({
  findOrderByIdempotencyKeyRepo: vi.fn(async (_db, key: string) =>
    key === 'idem_existing_123'
      ? {
          orderId: 'AA-EXIST',
          trackingToken: 'trk_existing',
          customerName: 'Kavitha',
          mobile: '9876543210',
          addressLine: '12 Temple St',
          city: 'Chennai',
          state: 'Tamil Nadu',
          pinCode: '600001',
          quantity: 1,
          unitPricePaise: 25000,
          subtotalPaise: 25000,
          shippingPaise: 6000,
          totalPaise: 31000,
          paymentMethod: 'paytm_gateway',
          paymentStatus: 'awaiting_payment',
          fulfillmentStatus: 'pending',
          createdAt: '2026-12-20T00:00:00.000Z',
          updatedAt: '2026-12-20T00:00:00.000Z',
        }
      : null,
  ),
  insertOrderGraphRepo: vi.fn(async () => undefined),
  deleteOrderOnReservationFailureRepo: vi.fn(async () => undefined),
  findOrderInternalIdRepo: vi.fn(async () => ({ id: 'ord_1', orderNumber: 'AA-TEST' })),
  findOrderSummaryRepo: vi.fn(async () => ({
    orderId: 'AA-TEST',
    trackingToken: 'trk_test_token',
    customerName: 'Anitha',
    mobile: '9876543210',
    addressLine: '45 Bazaar Road',
    city: 'Madurai',
    state: 'Tamil Nadu',
    pinCode: '625001',
    quantity: 2,
    unitPricePaise: 25000,
    subtotalPaise: 50000,
    shippingPaise: 6000,
    totalPaise: 56000,
    paymentMethod: 'direct_upi',
    paymentStatus: 'awaiting_verification',
    fulfillmentStatus: 'pending',
    createdAt: '2026-12-20T00:00:00.000Z',
    updatedAt: '2026-12-20T00:00:00.000Z',
  })),
  markPaymentVerifiedRepo: vi.fn(async () => undefined),
  markPaymentFailedRepo: vi.fn(async () => undefined),
  updateUtrReferenceRepo: vi.fn(async () => undefined),
  listAdminOrdersRepo: vi.fn(async () => []),
  packOrderRepo: vi.fn(async () => undefined),
  dispatchOrderRepo: vi.fn(async () => undefined),
  cancelOrderRepo: vi.fn(async () => undefined),
  listAuditLogRepo: vi.fn(async () => []),
}));

const localEnv: ValidatedWorkerEnv = {
  appEnv: 'local',
  allowMockPayments: true,
  allowSyntheticAuth: true,
  paytmMode: 'mock',
};

const prodEnv: ValidatedWorkerEnv = {
  appEnv: 'production',
  allowMockPayments: false,
  allowSyntheticAuth: false,
  paytmMode: 'production',
};

describe('orders.service', () => {
  it('returns existing order on matching idempotencyKey', async () => {
    const res = await createOrder({} as D1Database, {
      customerName: 'Kavitha',
      mobile: '9876543210',
      addressLine: '12 Temple St',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pinCode: '600001',
      quantity: 1,
      paymentMethod: 'paytm_gateway',
      idempotencyKey: 'idem_existing_123',
    });

    expect(res.orderId).toBe('AA-EXIST');
    expect(res.totalPaise).toBe(31000);
  });

  it('allows simulatePayment when APP_ENV is local and allowMockPayments is true', async () => {
    const res = await simulatePayment({} as D1Database, localEnv, 'AA-TEST', 'paid_verified');
    expect(res.orderId).toBe('AA-TEST');
  });

  it('blocks simulatePayment when APP_ENV is production', async () => {
    await expect(
      simulatePayment({} as D1Database, prodEnv, 'AA-TEST', 'paid_verified'),
    ).rejects.toThrow('Simulated payments are only permitted in local development.');
  });

  it('rejects UPI verification if confirmed amount mismatches order totalPaise', async () => {
    await expect(
      verifyDirectUpiPayment(
        {} as D1Database,
        'AA-TEST',
        { utrReference: 'UTR123456', amountConfirmedPaise: 31000 },
        'admin_1',
      ),
    ).rejects.toThrow('does not match order total');
  });
});
