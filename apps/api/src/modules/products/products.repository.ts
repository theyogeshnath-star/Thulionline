import type { BundleDto, ProductDto } from '@thuli/types';
import { generateRandomHex, nowIso } from '../../lib/crypto';

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  volume_ml: number;
  price_paise: number;
  is_active: number;
  disclaimer: string;
  available_qty: number | null;
}

interface BundleRow {
  id: string;
  product_id: string;
  name: string;
  tamil_name: string;
  bottle_count: number;
  volume_ml: number;
  regular_price_paise: number;
  selling_price_paise: number;
  badge: string | null;
  description: string;
  is_published: number;
  is_active: number;
  available_qty: number | null;
}

export interface CostComponentsRow {
  product_id: string;
  oil_cost_paise: number;
  raw_materials_cost_paise: number;
  packaging_cost_paise: number;
  labour_cost_paise: number;
  marketing_cost_paise: number;
  gst_rate_bps: number;
}

function mapProduct(row: ProductRow): ProductDto {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    volumeMl: row.volume_ml,
    pricePaise: row.price_paise,
    stockCount: row.available_qty ?? 0,
    isActive: row.is_active === 1,
    disclaimer: row.disclaimer,
  };
}

function mapBundle(row: BundleRow): BundleDto {
  return {
    id: row.id,
    productId: row.product_id,
    name: row.name,
    tamilName: row.tamil_name,
    bottleCount: row.bottle_count,
    volumeMl: row.volume_ml * row.bottle_count,
    regularPricePaise: row.regular_price_paise,
    sellingPricePaise: row.selling_price_paise,
    effectivePerBottlePaise: Math.round(row.selling_price_paise / row.bottle_count),
    ...(row.badge ? { badge: row.badge } : {}),
    description: row.description,
    isPublished: row.is_published === 1,
    isActive: row.is_active === 1,
    stockCount: row.available_qty ?? 0,
  };
}

export async function listActiveProducts(db: D1Database): Promise<ProductDto[]> {
  const { results } = await db
    .prepare(
      `SELECT p.id, p.slug, p.name, p.subtitle, p.volume_ml, p.price_paise, p.is_active, p.disclaimer,
              i.available_qty
       FROM products p
       LEFT JOIN inventory i ON i.product_id = p.id
       WHERE p.is_active = 1
       ORDER BY p.created_at ASC`,
    )
    .all<ProductRow>();

  return results.map(mapProduct);
}

export async function findProductBySlugOrId(
  db: D1Database,
  slugOrId: string,
): Promise<ProductDto | null> {
  const row = await db
    .prepare(
      `SELECT p.id, p.slug, p.name, p.subtitle, p.volume_ml, p.price_paise, p.is_active, p.disclaimer,
              i.available_qty
       FROM products p
       LEFT JOIN inventory i ON i.product_id = p.id
       WHERE p.slug = ? OR p.id = ?
       LIMIT 1`,
    )
    .bind(slugOrId, slugOrId)
    .first<ProductRow>();

  return row ? mapProduct(row) : null;
}

export async function listBundlesRepo(
  db: D1Database,
  publishedOnly: boolean,
): Promise<BundleDto[]> {
  const whereClause = publishedOnly
    ? 'WHERE b.is_published = 1 AND b.is_active = 1'
    : '';
  const { results } = await db
    .prepare(
      `SELECT b.id, b.product_id, b.name, b.tamil_name, b.bottle_count, p.volume_ml,
              b.regular_price_paise, b.selling_price_paise, b.badge, b.description,
              b.is_published, b.is_active, i.available_qty
       FROM product_bundles b
       INNER JOIN products p ON p.id = b.product_id
       LEFT JOIN inventory i ON i.product_id = b.product_id
       ${whereClause}
       ORDER BY b.sort_order ASC`,
    )
    .all<BundleRow>();

  return results.map(mapBundle);
}

export async function findBundleByIdRepo(
  db: D1Database,
  bundleId: string,
): Promise<BundleDto | null> {
  const row = await db
    .prepare(
      `SELECT b.id, b.product_id, b.name, b.tamil_name, b.bottle_count, p.volume_ml,
              b.regular_price_paise, b.selling_price_paise, b.badge, b.description,
              b.is_published, b.is_active, i.available_qty
       FROM product_bundles b
       INNER JOIN products p ON p.id = b.product_id
       LEFT JOIN inventory i ON i.product_id = b.product_id
       WHERE b.id = ?
       LIMIT 1`,
    )
    .bind(bundleId)
    .first<BundleRow>();

  return row ? mapBundle(row) : null;
}

export async function updateBundleRepo(
  db: D1Database,
  bundleId: string,
  patch: {
    sellingPricePaise?: number;
    regularPricePaise?: number;
    isActive?: boolean;
    isPublished?: boolean;
  },
  actorId: string,
): Promise<void> {
  const sets: string[] = [];
  const params: unknown[] = [];
  const now = nowIso();

  if (patch.sellingPricePaise !== undefined) {
    sets.push('selling_price_paise = ?');
    params.push(patch.sellingPricePaise);
  }
  if (patch.regularPricePaise !== undefined) {
    sets.push('regular_price_paise = ?');
    params.push(patch.regularPricePaise);
  }
  if (patch.isActive !== undefined) {
    sets.push('is_active = ?');
    params.push(patch.isActive ? 1 : 0);
  }
  if (patch.isPublished !== undefined) {
    sets.push('is_published = ?');
    params.push(patch.isPublished ? 1 : 0);
  }

  if (sets.length === 0) {
    return;
  }

  sets.push('updated_at = ?');
  params.push(now, bundleId);

  await db.batch([
    db
      .prepare(`UPDATE product_bundles SET ${sets.join(', ')} WHERE id = ?`)
      .bind(...params),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, 'admin', ?, 'bundle.updated', 'product_bundle', ?, ?, ?)`,
      )
      .bind(`aud_${generateRandomHex(8)}`, actorId, bundleId, JSON.stringify(patch), now),
  ]);
}

export async function getCostComponentsRepo(
  db: D1Database,
  productId: string,
): Promise<CostComponentsRow | null> {
  return db
    .prepare(
      `SELECT product_id, oil_cost_paise, raw_materials_cost_paise, packaging_cost_paise,
              labour_cost_paise, marketing_cost_paise, gst_rate_bps
       FROM product_cost_components
       WHERE product_id = ?
       LIMIT 1`,
    )
    .bind(productId)
    .first<CostComponentsRow>();
}
