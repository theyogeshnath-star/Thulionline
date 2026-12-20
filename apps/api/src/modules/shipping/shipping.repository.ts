import { generateRandomHex, nowIso } from '../../lib/crypto';

export interface ShippingZoneRow {
  id: string;
  name: string;
  state: string;
  pin_start: string;
  pin_end: string;
  is_active: number;
}

export interface ShippingSlabRow {
  id: string;
  zone_id: string;
  min_qty: number;
  max_qty: number;
  rate_paise: number;
  rate_version: string;
  is_active: number;
}

export async function findActiveZoneForPinRepo(
  db: D1Database,
  pinCode: string,
): Promise<ShippingZoneRow | null> {
  return db
    .prepare(
      `SELECT id, name, state, pin_start, pin_end, is_active
       FROM shipping_zones
       WHERE is_active = 1 AND ? BETWEEN pin_start AND pin_end
       LIMIT 1`,
    )
    .bind(pinCode)
    .first<ShippingZoneRow>();
}

export interface ShippingWeightSlabRow {
  id: string;
  origin_pin: string;
  max_weight_grams: number;
  rate_paise: number;
  rate_version: string;
  is_active: number;
  note: string;
}

export async function findActiveSlabRepo(
  db: D1Database,
  zoneId: string,
  quantity: number,
): Promise<ShippingSlabRow | null> {
  return db
    .prepare(
      `SELECT id, zone_id, min_qty, max_qty, rate_paise, rate_version, is_active
       FROM shipping_slabs
       WHERE zone_id = ? AND is_active = 1 AND ? BETWEEN min_qty AND max_qty
       LIMIT 1`,
    )
    .bind(zoneId, quantity)
    .first<ShippingSlabRow>();
}

export async function listShippingWeightSlabsRepo(
  db: D1Database,
): Promise<ShippingWeightSlabRow[]> {
  const { results } = await db
    .prepare(
      `SELECT id, origin_pin, max_weight_grams, rate_paise, rate_version, is_active, note
       FROM shipping_weight_slabs
       ORDER BY max_weight_grams ASC`,
    )
    .all<ShippingWeightSlabRow>();
  return results;
}

export async function updateWeightSlabRepo(
  db: D1Database,
  slabId: string,
  patch: { ratePaise?: number; isActive?: boolean; note?: string },
  actorId: string,
): Promise<void> {
  const sets: string[] = [];
  const params: unknown[] = [];
  const now = nowIso();

  if (patch.ratePaise !== undefined) {
    sets.push('rate_paise = ?');
    params.push(patch.ratePaise);
  }
  if (patch.isActive !== undefined) {
    sets.push('is_active = ?');
    params.push(patch.isActive ? 1 : 0);
  }
  if (patch.note !== undefined) {
    sets.push('note = ?');
    params.push(patch.note);
  }
  if (sets.length === 0) return;

  sets.push('updated_at = ?');
  params.push(now, slabId);

  await db.batch([
    db
      .prepare(`UPDATE shipping_weight_slabs SET ${sets.join(', ')} WHERE id = ?`)
      .bind(...params),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, 'admin', ?, 'shipping_slab.updated', 'shipping_weight_slab', ?, ?, ?)`,
      )
      .bind(`aud_${generateRandomHex(8)}`, actorId, slabId, JSON.stringify(patch), now),
  ]);
}
