import type {
  OrderLineInput,
  ShippingQuoteRequest,
  ShippingQuoteResponse,
  ShippingWeightSlabDto,
} from '@thuli/types';
import { addMinutesIso } from '../../lib/crypto';
import { getProductByIdOrSlug, resolveOrderLinesPricing } from '../products';
import {
  findActiveSlabRepo,
  findActiveZoneForPinRepo,
  listShippingWeightSlabsRepo,
} from './shipping.repository';

export async function calculateShippingQuote(
  db: D1Database,
  input: ShippingQuoteRequest & { bundleId?: string; items?: readonly OrderLineInput[] },
): Promise<ShippingQuoteResponse> {
  let physicalBottles = input.quantity;
  let subtotalPaise: number;

  if (input.bundleId || (input.items && input.items.length > 0)) {
    const pricing = await resolveOrderLinesPricing(db, {
      quantity: input.quantity,
      ...(input.bundleId ? { bundleId: input.bundleId } : {}),
      ...(input.items ? { items: input.items } : {}),
    });
    physicalBottles = pricing.totalPhysicalBottles;
    subtotalPaise = pricing.subtotalPaise;
  } else {
    const product = await getProductByIdOrSlug(db, input.productId);
    subtotalPaise = product.pricePaise * input.quantity;
  }

  const expiresAt = addMinutesIso(15);

  if (input.state.trim().toLowerCase() !== 'tamil nadu') {
    return {
      serviceable: false,
      region: input.state,
      quantity: physicalBottles,
      shippingPaise: null,
      subtotalPaise,
      totalPaise: null,
      rateVersion: 'unserviceable',
      expiresAt,
      message: 'Currently we deliver only within Tamil Nadu (PIN 600001-649999).',
    };
  }

  const zone = await findActiveZoneForPinRepo(db, input.pinCode);
  if (!zone) {
    return {
      serviceable: false,
      region: input.state,
      quantity: physicalBottles,
      shippingPaise: null,
      subtotalPaise,
      totalPaise: null,
      rateVersion: 'unserviceable',
      expiresAt,
      message: 'PIN code is outside the serviceable Tamil Nadu range (600001-649999).',
    };
  }

  // Gate 3 safety lock: 3+ physical bottles remain blocked until courier slabs & parcel weights are approved
  if (physicalBottles > 2) {
    return {
      serviceable: false,
      region: zone.name,
      quantity: physicalBottles,
      shippingPaise: null,
      subtotalPaise,
      totalPaise: null,
      rateVersion: 'slab_unverified',
      expiresAt,
      message:
        'Online checkout currently supports 1 or 2 bottles. Courier slabs for 3+ bottles are pending verification.',
    };
  }

  const slab = await findActiveSlabRepo(db, zone.id, physicalBottles);
  if (!slab) {
    return {
      serviceable: false,
      region: zone.name,
      quantity: physicalBottles,
      shippingPaise: null,
      subtotalPaise,
      totalPaise: null,
      rateVersion: 'slab_unavailable',
      expiresAt,
      message: 'No active shipping slab found for the requested quantity.',
    };
  }

  return {
    serviceable: true,
    region: zone.name,
    quantity: physicalBottles,
    shippingPaise: slab.rate_paise,
    subtotalPaise,
    totalPaise: subtotalPaise + slab.rate_paise,
    rateVersion: slab.rate_version,
    expiresAt,
    message: `${zone.name} standard courier`,
  };
}

export interface WeightShippingInput {
  readonly physicalBottles: number;
  readonly bottleWeightGrams?: number;
  readonly outerPackagingGrams?: number;
  readonly dimensionsCm?: { readonly l: number; readonly w: number; readonly h: number };
  readonly slabs: ReadonlyArray<{
    readonly maxWeightGrams: number;
    readonly ratePaise: number;
    readonly rateVersion: string;
    readonly isActive: boolean;
  }>;
}

export interface WeightShippingResult {
  readonly chargeableWeightGrams: number;
  readonly matchedRatePaise: number | null;
  readonly rateVersion: string;
  readonly serviceable: boolean;
  readonly reason: string;
}

/**
 * Deterministic weight-based shipping calculator (supports 1..12+ bottles).
 * Uses max(grossWeightGrams, volumetricWeightGrams) and never invents rates above 2kg.
 */
export function evaluateWeightBasedShipping(
  input: WeightShippingInput,
): WeightShippingResult {
  const bottleGrams = input.bottleWeightGrams ?? 110;
  const packagingGrams = input.outerPackagingGrams ?? 0;
  const grossWeightGrams = input.physicalBottles * bottleGrams + packagingGrams;
  const volumetricWeightGrams = input.dimensionsCm
    ? Math.ceil(
        ((input.dimensionsCm.l * input.dimensionsCm.w * input.dimensionsCm.h) / 5000) * 1000,
      )
    : 0;
  const chargeableWeightGrams = Math.max(grossWeightGrams, volumetricWeightGrams);

  const activeSlabs = input.slabs
    .filter((s) => s.isActive)
    .sort((a, b) => a.maxWeightGrams - b.maxWeightGrams);

  const matched = activeSlabs.find((s) => chargeableWeightGrams <= s.maxWeightGrams);
  if (!matched) {
    return {
      chargeableWeightGrams,
      matchedRatePaise: null,
      rateVersion: 'weight_slab_unverified',
      serviceable: false,
      reason:
        chargeableWeightGrams > 2000
          ? 'Parcel exceeds 2 kg maximum online courier slab; manual quote required.'
          : 'Weight-based shipping slabs are pending owner verification.',
    };
  }

  return {
    chargeableWeightGrams,
    matchedRatePaise: matched.ratePaise,
    rateVersion: matched.rateVersion,
    serviceable: true,
    reason: `Matched <= ${matched.maxWeightGrams}g slab`,
  };
}

export async function listWeightSlabsAdmin(
  db: D1Database,
): Promise<ShippingWeightSlabDto[]> {
  const rows = await listShippingWeightSlabsRepo(db);
  return rows.map((row) => ({
    id: row.id,
    originPin: row.origin_pin,
    maxWeightGrams: row.max_weight_grams,
    ratePaise: row.rate_paise,
    rateVersion: row.rate_version,
    isActive: row.is_active === 1,
    note: row.note,
  }));
}

export async function updateWeightSlabAdmin(
  db: D1Database,
  slabId: string,
  patch: { ratePaise?: number; isActive?: boolean; note?: string },
  actorId: string,
): Promise<ShippingWeightSlabDto[]> {
  const { updateWeightSlabRepo } = await import('./shipping.repository');
  await updateWeightSlabRepo(db, slabId, patch, actorId);
  return listWeightSlabsAdmin(db);
}
