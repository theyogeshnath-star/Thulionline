import { describe, expect, it } from 'vitest';
import { evaluateWeightBasedShipping } from './shipping.service';

const PROPOSED_SLABS = [
  { maxWeightGrams: 250, ratePaise: 6500, rateVersion: 'tn-weight-v2', isActive: true },
  { maxWeightGrams: 500, ratePaise: 6500, rateVersion: 'tn-weight-v2', isActive: true },
  { maxWeightGrams: 1000, ratePaise: 10000, rateVersion: 'tn-weight-v2', isActive: true },
  { maxWeightGrams: 2000, ratePaise: 20000, rateVersion: 'tn-weight-v2', isActive: true },
];

describe('weight-based shipping engine (1..12+ bottles)', () => {
  it('calculates supplied slab rates for 1, 2, 3, 4, 6, and 12 bottles (110g/bottle)', () => {
    expect(evaluateWeightBasedShipping({ physicalBottles: 1, slabs: PROPOSED_SLABS }).matchedRatePaise).toBe(6500);
    expect(evaluateWeightBasedShipping({ physicalBottles: 2, slabs: PROPOSED_SLABS }).matchedRatePaise).toBe(6500);
    expect(evaluateWeightBasedShipping({ physicalBottles: 3, slabs: PROPOSED_SLABS }).matchedRatePaise).toBe(6500);
    expect(evaluateWeightBasedShipping({ physicalBottles: 4, slabs: PROPOSED_SLABS }).matchedRatePaise).toBe(6500);
    expect(evaluateWeightBasedShipping({ physicalBottles: 6, slabs: PROPOSED_SLABS }).matchedRatePaise).toBe(10000);
    expect(evaluateWeightBasedShipping({ physicalBottles: 12, slabs: PROPOSED_SLABS }).matchedRatePaise).toBe(20000);
  });

  it('accounts for outer packaging weight pushing 4 bottles over 500g into 1kg slab', () => {
    const res = evaluateWeightBasedShipping({
      physicalBottles: 4,
      outerPackagingGrams: 80,
      slabs: PROPOSED_SLABS,
    });
    expect(res.chargeableWeightGrams).toBe(520);
    expect(res.matchedRatePaise).toBe(10000);
  });

  it('uses volumetric weight when larger than gross weight', () => {
    const res = evaluateWeightBasedShipping({
      physicalBottles: 1,
      dimensionsCm: { l: 25, w: 20, h: 10 }, // 5000 / 5000 = 1kg -> 1000g
      slabs: PROPOSED_SLABS,
    });
    expect(res.chargeableWeightGrams).toBe(1000);
    expect(res.matchedRatePaise).toBe(10000);
  });

  it('blocks parcels exceeding 2kg without inventing rates', () => {
    const res = evaluateWeightBasedShipping({
      physicalBottles: 20, // 2200g
      slabs: PROPOSED_SLABS,
    });
    expect(res.serviceable).toBe(false);
    expect(res.matchedRatePaise).toBeNull();
  });

  it('blocks checkout when proposed weight slabs are inactive', () => {
    const inactive = PROPOSED_SLABS.map((s) => ({ ...s, isActive: false }));
    const res = evaluateWeightBasedShipping({ physicalBottles: 3, slabs: inactive });
    expect(res.serviceable).toBe(false);
    expect(res.rateVersion).toBe('weight_slab_unverified');
  });
});
