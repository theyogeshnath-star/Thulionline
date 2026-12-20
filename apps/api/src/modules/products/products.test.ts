import { describe, expect, it, vi } from 'vitest';
import { getAdminCostingSummary, resolveOrderLinesPricing } from './products.service';

const BUNDLES: Record<string, {
  id: string;
  productId: string;
  name: string;
  tamilName: string;
  bottleCount: number;
  volumeMl: number;
  regularPricePaise: number;
  sellingPricePaise: number;
  effectivePerBottlePaise: number;
  description: string;
  isPublished: boolean;
  isActive: boolean;
  stockCount: number;
}> = {
  'AA-THODAKKAM': {
    id: 'AA-THODAKKAM',
    productId: 'prod_authentic_aroma_100ml',
    name: 'THULI Thodakkam',
    tamilName: 'தொடக்கம்',
    bottleCount: 1,
    volumeMl: 100,
    regularPricePaise: 25000,
    sellingPricePaise: 25000,
    effectivePerBottlePaise: 25000,
    description: 'Single',
    isPublished: true,
    isActive: true,
    stockCount: 50,
  },
  'AA-ANBU-DUO': {
    id: 'AA-ANBU-DUO',
    productId: 'prod_authentic_aroma_100ml',
    name: 'THULI Anbu Duo',
    tamilName: 'அன்பு',
    bottleCount: 2,
    volumeMl: 200,
    regularPricePaise: 50000,
    sellingPricePaise: 48900,
    effectivePerBottlePaise: 24450,
    description: 'Duo',
    isPublished: true,
    isActive: true,
    stockCount: 50,
  },
  'AA-NALAM-TRIO': {
    id: 'AA-NALAM-TRIO',
    productId: 'prod_authentic_aroma_100ml',
    name: 'THULI Nalam Trio',
    tamilName: 'நலம்',
    bottleCount: 3,
    volumeMl: 300,
    regularPricePaise: 75000,
    sellingPricePaise: 69900,
    effectivePerBottlePaise: 23300,
    description: 'Trio',
    isPublished: true,
    isActive: true,
    stockCount: 50,
  },
  'AA-VALAM-4': {
    id: 'AA-VALAM-4',
    productId: 'prod_authentic_aroma_100ml',
    name: 'THULI Valam',
    tamilName: 'வளம்',
    bottleCount: 4,
    volumeMl: 400,
    regularPricePaise: 100000,
    sellingPricePaise: 92000,
    effectivePerBottlePaise: 23000,
    description: 'Unpublished',
    isPublished: false,
    isActive: false,
    stockCount: 50,
  },
};

vi.mock('./products.repository', () => ({
  listActiveProducts: vi.fn(async () => []),
  findProductBySlugOrId: vi.fn(async () => null),
  listBundlesRepo: vi.fn(async () => [
    BUNDLES['AA-THODAKKAM'],
    BUNDLES['AA-ANBU-DUO'],
    BUNDLES['AA-NALAM-TRIO'],
  ]),
  findBundleByIdRepo: vi.fn(async (_db, id: string) => BUNDLES[id] ?? null),
  updateBundleRepo: vi.fn(async () => undefined),
  getCostComponentsRepo: vi.fn(async () => ({
    product_id: 'prod_authentic_aroma_100ml',
    oil_cost_paise: 4400,
    raw_materials_cost_paise: 2000,
    packaging_cost_paise: 2500,
    labour_cost_paise: 2500,
    marketing_cost_paise: 3500,
    gst_rate_bps: 1800,
  })),
}));

describe('products.service — bundles & costing', () => {
  it('computes authoritative paise prices for Thodakkam, Anbu Duo, and Nalam Trio', async () => {
    const t = await resolveOrderLinesPricing({} as D1Database, {
      quantity: 1,
      bundleId: 'AA-THODAKKAM',
    });
    expect(t.subtotalPaise).toBe(25000);
    expect(t.totalPhysicalBottles).toBe(1);

    const d = await resolveOrderLinesPricing({} as D1Database, {
      quantity: 1,
      bundleId: 'AA-ANBU-DUO',
    });
    expect(d.subtotalPaise).toBe(48900);
    expect(d.totalPhysicalBottles).toBe(2);

    const n = await resolveOrderLinesPricing({} as D1Database, {
      quantity: 1,
      bundleId: 'AA-NALAM-TRIO',
    });
    expect(n.subtotalPaise).toBe(69900);
    expect(n.totalPhysicalBottles).toBe(3);
  });

  it('calculates 6 physical bottles for 2x Nalam Trio and rejects unpublished 4-bottle pack', async () => {
    const mixed = await resolveOrderLinesPricing({} as D1Database, {
      quantity: 2,
      items: [{ bundleId: 'AA-NALAM-TRIO', quantity: 2 }],
    });
    expect(mixed.totalPhysicalBottles).toBe(6);
    expect(mixed.subtotalPaise).toBe(139800);

    await expect(
      resolveOrderLinesPricing({} as D1Database, {
        quantity: 1,
        bundleId: 'AA-VALAM-4',
      }),
    ).rejects.toThrow('not currently available');
  });

  it('computes 11400 paise manufacturing and 14900 paise allocated cost per bottle', async () => {
    const costing = await getAdminCostingSummary({} as D1Database);
    expect(costing.manufacturingTotalPaise).toBe(11400);
    expect(costing.allocatedTotalPaise).toBe(14900);
    expect(costing.packEstimates).toHaveLength(3);
  });
});
