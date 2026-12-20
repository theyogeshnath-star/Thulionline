import { describe, expect, it } from 'vitest';
import { reserveStockAtomic } from './index';

function createAtomicMemoryDb(initialQty: number): D1Database {
  let availableQty = initialQty;
  let reservedQty = 0;

  return {
    prepare: (sql: string) => ({
      bind: (...args: unknown[]) => ({
        run: async () => {
          if (sql.includes('UPDATE inventory') && sql.includes('available_qty >= ?')) {
            const qty = Number(args[0]);
            const needed = Number(args[4]);
            if (availableQty >= needed) {
              availableQty -= qty;
              reservedQty += qty;
              return { meta: { changes: 1 } };
            }
            return { meta: { changes: 0 } };
          }
          return { meta: { changes: 1 } };
        },
        all: async () => ({ results: [] }),
        first: async () => ({ available_qty: availableQty, reserved_qty: reservedQty }),
      }),
    }),
    batch: async () => [],
  } as unknown as D1Database;
}

describe('inventory module — concurrency & oversell protection', () => {
  it('allows only one reservation when two concurrent requests compete for the last bottle', async () => {
    const db = createAtomicMemoryDb(1);

    const results = await Promise.allSettled([
      reserveStockAtomic(db, {
        productId: 'prod_authentic_aroma_100ml',
        orderId: 'ord_1',
        quantity: 1,
      }),
      reserveStockAtomic(db, {
        productId: 'prod_authentic_aroma_100ml',
        orderId: 'ord_2',
        quantity: 1,
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
  });
});
