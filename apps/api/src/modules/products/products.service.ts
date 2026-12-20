import type {
  BundleDto,
  CostingSummaryDto,
  OrderLineInput,
  ProductDto,
} from '@thuli/types';
import { AppError } from '../../lib/errors';
import {
  findBundleByIdRepo,
  findProductBySlugOrId,
  getCostComponentsRepo,
  listActiveProducts,
  listBundlesRepo,
  updateBundleRepo,
} from './products.repository';

export interface ResolvedOrderLine {
  readonly bundleId: string;
  readonly bundleName: string;
  readonly productId: string;
  readonly volumeMlPerBottle: number;
  readonly bundleQuantity: number;
  readonly bottleCountPerBundle: number;
  readonly totalBottles: number;
  readonly unitBundlePricePaise: number;
  readonly lineTotalPaise: number;
  readonly regularLineTotalPaise: number;
}

export interface ResolvedOrderPricing {
  readonly productId: string;
  readonly lines: readonly ResolvedOrderLine[];
  readonly totalPhysicalBottles: number;
  readonly regularTotalPaise: number;
  readonly subtotalPaise: number;
}

export async function getActiveProducts(db: D1Database): Promise<ProductDto[]> {
  return listActiveProducts(db);
}

export async function getProductByIdOrSlug(
  db: D1Database,
  slugOrId: string,
): Promise<ProductDto> {
  const product = await findProductBySlugOrId(db, slugOrId);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
  }
  return product;
}

export async function getPublishedBundles(db: D1Database): Promise<BundleDto[]> {
  return listBundlesRepo(db, true);
}

export async function getAllBundlesAdmin(db: D1Database): Promise<BundleDto[]> {
  return listBundlesRepo(db, false);
}

export async function updateBundleAdmin(
  db: D1Database,
  bundleId: string,
  patch: {
    sellingPricePaise?: number;
    regularPricePaise?: number;
    isActive?: boolean;
    isPublished?: boolean;
  },
  actorId: string,
): Promise<BundleDto> {
  const existing = await findBundleByIdRepo(db, bundleId);
  if (!existing) {
    throw new AppError(404, 'BUNDLE_NOT_FOUND', `Bundle ${bundleId} not found.`);
  }
  await updateBundleRepo(db, bundleId, patch, actorId);
  const updated = await findBundleByIdRepo(db, bundleId);
  if (!updated) {
    throw new AppError(500, 'BUNDLE_READBACK_FAILED', 'Bundle could not be reloaded.');
  }
  return updated;
}

/**
 * Centralized deterministic pricing engine.
 * Never trusts frontend-supplied prices or automatic unapproved combo conversions.
 */
export async function resolveOrderLinesPricing(
  db: D1Database,
  input: { quantity: number; bundleId?: string; items?: readonly OrderLineInput[] },
): Promise<ResolvedOrderPricing> {
  const requestedItems: readonly OrderLineInput[] =
    input.items && input.items.length > 0
      ? input.items
      : [{ bundleId: input.bundleId ?? 'AA-THODAKKAM', quantity: input.quantity }];

  const lines: ResolvedOrderLine[] = [];
  let totalPhysicalBottles = 0;
  let regularTotalPaise = 0;
  let subtotalPaise = 0;
  let primaryProductId = 'prod_authentic_aroma_100ml';

  for (const item of requestedItems) {
    const bundle = await findBundleByIdRepo(db, item.bundleId);
    if (!bundle || !bundle.isActive || !bundle.isPublished) {
      throw new AppError(
        400,
        'BUNDLE_UNAVAILABLE',
        `Selected pack (${item.bundleId}) is not currently available for online purchase.`,
      );
    }

    primaryProductId = bundle.productId;
    const lineBottles = bundle.bottleCount * item.quantity;
    const lineTotal = bundle.sellingPricePaise * item.quantity;
    const regularTotal = bundle.regularPricePaise * item.quantity;

    totalPhysicalBottles += lineBottles;
    subtotalPaise += lineTotal;
    regularTotalPaise += regularTotal;

    lines.push({
      bundleId: bundle.id,
      bundleName: bundle.name,
      productId: bundle.productId,
      volumeMlPerBottle: Math.round(bundle.volumeMl / bundle.bottleCount),
      bundleQuantity: item.quantity,
      bundleCount: item.quantity,
      bottleCountPerBundle: bundle.bottleCount,
      totalBottles: lineBottles,
      unitBundlePricePaise: bundle.sellingPricePaise,
      lineTotalPaise: lineTotal,
      regularLineTotalPaise: regularTotal,
    } as ResolvedOrderLine);
  }

  return {
    productId: primaryProductId,
    lines,
    totalPhysicalBottles,
    regularTotalPaise,
    subtotalPaise,
  };
}

export async function getAdminCostingSummary(
  db: D1Database,
  productId = 'prod_authentic_aroma_100ml',
): Promise<CostingSummaryDto> {
  const cost = await getCostComponentsRepo(db, productId);
  if (!cost) {
    throw new AppError(404, 'COSTING_NOT_FOUND', 'Cost configuration not found.');
  }

  const manufacturingTotalPaise =
    cost.oil_cost_paise +
    cost.raw_materials_cost_paise +
    cost.packaging_cost_paise +
    cost.labour_cost_paise;
  const allocatedTotalPaise = manufacturingTotalPaise + cost.marketing_cost_paise;

  const bundles = await listBundlesRepo(db, true);
  const gstDivisor = 1 + cost.gst_rate_bps / 10000;

  const packEstimates = bundles.map((bundle) => {
    const exGstRevenuePaise = Math.round(bundle.sellingPricePaise / gstDivisor);
    const allocatedCostPaise = allocatedTotalPaise * bundle.bottleCount;
    const estimatedContributionProfitPaise = exGstRevenuePaise - allocatedCostPaise;
    const estimatedContributionMarginPct =
      exGstRevenuePaise > 0
        ? Math.round((estimatedContributionProfitPaise / bundle.sellingPricePaise) * 1000) / 10
        : 0;

    return {
      bundleId: bundle.id,
      name: bundle.name,
      bottleCount: bundle.bottleCount,
      sellingPricePaise: bundle.sellingPricePaise,
      exGstRevenuePaise,
      allocatedCostPaise,
      estimatedContributionProfitPaise,
      estimatedContributionMarginPct,
    };
  });

  return {
    productId: cost.product_id,
    oilCostPaise: cost.oil_cost_paise,
    rawMaterialsCostPaise: cost.raw_materials_cost_paise,
    packagingCostPaise: cost.packaging_cost_paise,
    labourCostPaise: cost.labour_cost_paise,
    manufacturingTotalPaise,
    marketingCostPaise: cost.marketing_cost_paise,
    allocatedTotalPaise,
    gstRateBps: cost.gst_rate_bps,
    packEstimates,
  };
}
