import { describe, expect, it, vi } from 'vitest';
import { calculateShippingQuote } from './shipping.service';

function createMockDb(options?: { noZone?: boolean; noSlab?: boolean }) {
  return {
    prepare: vi.fn((sql: string) => ({
      bind: vi.fn(() => ({
        first: vi.fn(async () => {
          if (sql.includes('FROM products')) {
            return {
              id: 'prod_authentic_aroma_100ml',
              slug: 'authentic-aroma',
              name: 'Authentic Aroma',
              subtitle: '100 ml Herbal Hair Oil',
              volume_ml: 100,
              price_paise: 25000,
              is_active: 1,
              disclaimer: 'Traditional topical hair oil.',
              available_qty: 50,
            };
          }
          if (sql.includes('FROM shipping_zones')) {
            if (options?.noZone) return null;
            return {
              id: 'zone_tn',
              name: 'Tamil Nadu',
              state: 'Tamil Nadu',
              pin_start: '600001',
              pin_end: '649999',
              is_active: 1,
            };
          }
          if (sql.includes('FROM shipping_slabs')) {
            if (options?.noSlab) return null;
            return {
              id: 'slab_tn_1_2',
              zone_id: 'zone_tn',
              min_qty: 1,
              max_qty: 2,
              rate_paise: 6000,
              rate_version: 'tn-v1-2026',
              is_active: 1,
            };
          }
          return null;
        }),
      })),
    })),
  } as unknown as D1Database;
}

describe('shipping.service', () => {
  it('computes 31000 paise total for 1 bottle in Tamil Nadu', async () => {
    const db = createMockDb();
    const res = await calculateShippingQuote(db, {
      productId: 'prod_authentic_aroma_100ml',
      quantity: 1,
      pinCode: '600001',
      state: 'Tamil Nadu',
    });

    expect(res.serviceable).toBe(true);
    expect(res.subtotalPaise).toBe(25000);
    expect(res.shippingPaise).toBe(6000);
    expect(res.totalPaise).toBe(31000);
  });

  it('computes 56000 paise total for 2 bottles in Tamil Nadu', async () => {
    const db = createMockDb();
    const res = await calculateShippingQuote(db, {
      productId: 'prod_authentic_aroma_100ml',
      quantity: 2,
      pinCode: '641001',
      state: 'Tamil Nadu',
    });

    expect(res.serviceable).toBe(true);
    expect(res.subtotalPaise).toBe(50000);
    expect(res.shippingPaise).toBe(6000);
    expect(res.totalPaise).toBe(56000);
  });

  it('blocks 3+ bottles when courier slabs are unverified', async () => {
    const db = createMockDb();
    const res = await calculateShippingQuote(db, {
      productId: 'prod_authentic_aroma_100ml',
      quantity: 3,
      pinCode: '600001',
      state: 'Tamil Nadu',
    });

    expect(res.serviceable).toBe(false);
    expect(res.shippingPaise).toBeNull();
    expect(res.totalPaise).toBeNull();
    expect(res.rateVersion).toBe('slab_unverified');
  });
});
