import { describe, expect, it, vi } from 'vitest';
import { createPaytmAdapter } from './paytmAdapter';
import type { ValidatedWorkerEnv } from '../../config/env';
import type { WorkerBindings } from '../../lib/workerTypes';
import { processPaytmCallback } from './payments.service';

vi.mock('../orders', () => ({
  getAdminOrder: vi.fn(async () => ({
    orderId: 'AA-PAYTM-1',
    trackingToken: 'trk_paytm_1',
    customerName: 'Demo',
    mobile: '9876543210',
    addressLine: '12 Street',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pinCode: '600001',
    quantity: 2,
    unitPricePaise: 48900,
    subtotalPaise: 48900,
    shippingPaise: 6000,
    totalPaise: 54900,
    paymentMethod: 'paytm_gateway',
    paymentStatus: 'awaiting_payment',
    fulfillmentStatus: 'pending',
    createdAt: '2026-12-20T00:00:00.000Z',
    updatedAt: '2026-12-20T00:00:00.000Z',
  })),
  applyGatewayPaymentOutcome: vi.fn(async (_db, orderId, outcome) => ({
    orderId,
    paymentStatus: outcome,
    fulfillmentStatus: outcome === 'paid_verified' ? 'pending' : 'cancelled',
  })),
}));

vi.mock('./payments.repository', () => ({
  findOrderInternalIdForPaymentRepo: vi.fn(async () => 'ord_paytm_1'),
  recordPaymentEventIfNewRepo: vi.fn(async (_db, params: { providerEventId: string }) =>
    params.providerEventId !== 'TXN_DUPLICATE',
  ),
}));

const localEnv: ValidatedWorkerEnv = {
  appEnv: 'local',
  allowMockPayments: true,
  allowSyntheticAuth: true,
  paytmMode: 'mock',
};

describe('payments.service', () => {
  it('verifies valid Paytm HMAC checksum and rejects tampered checksum', async () => {
    const adapter = createPaytmAdapter({ mode: 'mock' });
    const checksum = await adapter.signPayload({
      orderId: 'AA-PAYTM-1',
      txnId: 'TXN_VALID_001',
      status: 'TXN_SUCCESS',
      amountPaise: 54900,
    });

    const ok = await processPaytmCallback(
      {} as D1Database,
      localEnv,
      {} as WorkerBindings,
      {
        orderId: 'AA-PAYTM-1',
        txnId: 'TXN_VALID_001',
        status: 'TXN_SUCCESS',
        amountPaise: 54900,
        checksum,
      },
    );
    expect(ok.duplicate).toBe(false);

    await expect(
      processPaytmCallback(
        {} as D1Database,
        localEnv,
        {} as WorkerBindings,
        {
          orderId: 'AA-PAYTM-1',
          txnId: 'TXN_VALID_001',
          status: 'TXN_SUCCESS',
          amountPaise: 54900,
          checksum: '0'.repeat(64),
        },
      ),
    ).rejects.toThrow('checksum verification failed');
  });

  it('deduplicates duplicate Paytm callbacks cleanly', async () => {
    const adapter = createPaytmAdapter({ mode: 'mock' });
    const checksum = await adapter.signPayload({
      orderId: 'AA-PAYTM-1',
      txnId: 'TXN_DUPLICATE',
      status: 'TXN_SUCCESS',
      amountPaise: 54900,
    });

    const res = await processPaytmCallback(
      {} as D1Database,
      localEnv,
      {} as WorkerBindings,
      {
        orderId: 'AA-PAYTM-1',
        txnId: 'TXN_DUPLICATE',
        status: 'TXN_SUCCESS',
        amountPaise: 54900,
        checksum,
      },
    );
    expect(res.duplicate).toBe(true);
  });

  it('verifies Paytm AES-128-CBC checksum in staging mode and rejects tampering', async () => {
    const stagingAdapter = createPaytmAdapter({
      mode: 'staging',
      mid: 'TEST_MID_123',
      merchantKey: 'TEST_MERCHANT_KEY_16',
    });
    const payload = {
      orderId: 'AA-PAYTM-1',
      txnId: 'TXN_STAGE_001',
      status: 'TXN_SUCCESS' as const,
      amountPaise: 54900,
    };
    const checksum = await stagingAdapter.signPayload(payload);
    expect(await stagingAdapter.verifyChecksum({ ...payload, checksum })).toBe(true);
    expect(
      await stagingAdapter.verifyChecksum({ ...payload, amountPaise: 100, checksum }),
    ).toBe(false);
  });
});
