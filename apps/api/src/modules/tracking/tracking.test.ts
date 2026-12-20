import { describe, expect, it, vi } from 'vitest';
import { getPublicTrackingByToken } from './tracking.service';

describe('tracking.service', () => {
  it('returns PublicTrackingDto without any customer PII fields', async () => {
    const db = {
      prepare: vi.fn(() => ({
        bind: vi.fn(() => ({
          first: vi.fn(async () => ({
            order_number: 'AA-DEMO-001',
            payment_status: 'paid_verified',
            fulfillment_status: 'dispatched',
            courier_name: 'ST Courier',
            courier_tracking_id: 'ST99887766TN',
            courier_tracking_url: 'https://stcourier.com/track',
            updated_at: '2026-12-20T00:00:00.000Z',
          })),
        })),
      })),
    } as unknown as D1Database;

    const result = await getPublicTrackingByToken(db, 'trk_demo_secret_token_001');
    expect(result.orderId).toBe('AA-DEMO-001');
    expect(result.fulfillmentStatus).toBe('dispatched');
    const raw = result as unknown as Record<string, unknown>;
    expect(raw.mobile).toBeUndefined();
    expect(raw.addressLine).toBeUndefined();
    expect(raw.customerName).toBeUndefined();
  });

  it('rejects short invalid tokens', async () => {
    await expect(getPublicTrackingByToken({} as D1Database, 'abc')).rejects.toThrow(
      'Enter a valid tracking token.',
    );
  });
});
