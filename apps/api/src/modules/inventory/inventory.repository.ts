import { addMinutesIso, generateRandomHex, nowIso } from '../../lib/crypto';
import { AppError } from '../../lib/errors';

interface ReservationRow {
  id: string;
  product_id: string;
  order_id: string;
  quantity: number;
  status: string;
}

export async function releaseExpiredReservationsRepo(db: D1Database): Promise<number> {
  const now = nowIso();
  const expired = await db
    .prepare(
      `SELECT id, product_id, order_id, quantity, status
       FROM inventory_reservations
       WHERE status = 'active' AND expires_at <= ?
       LIMIT 50`,
    )
    .bind(now)
    .all<ReservationRow>();

  let releasedCount = 0;
  for (const row of expired.results ?? []) {
    const updateRes = await db
      .prepare(
        `UPDATE inventory_reservations
         SET status = 'expired'
         WHERE id = ? AND status = 'active'`,
      )
      .bind(row.id)
      .run();

    if ((updateRes.meta?.changes ?? 0) === 1) {
      await db.batch([
        db
          .prepare(
            `UPDATE inventory
             SET available_qty = available_qty + ?,
                 reserved_qty = MAX(0, reserved_qty - ?),
                 updated_at = ?
             WHERE product_id = ?`,
          )
          .bind(row.quantity, row.quantity, now, row.product_id),
        db
          .prepare(
            `INSERT INTO stock_movements (id, product_id, order_id, delta, movement_type, reason, actor_id, created_at)
             VALUES (?, ?, ?, ?, 'expire', 'Reservation TTL expired', 'system', ?)`,
          )
          .bind(`mov_${generateRandomHex(8)}`, row.product_id, row.order_id, row.quantity, now),
      ]);
      releasedCount += 1;
    }
  }

  return releasedCount;
}

export async function reserveStockAtomicRepo(
  db: D1Database,
  params: { productId: string; orderId: string; quantity: number; ttlMinutes?: number },
): Promise<void> {
  if (!Number.isInteger(params.quantity) || params.quantity <= 0) {
    throw new AppError(400, 'INVALID_QUANTITY', 'Reservation quantity must be a positive integer.');
  }

  const now = nowIso();
  const expiresAt = addMinutesIso(params.ttlMinutes ?? 15);

  const deductRes = await db
    .prepare(
      `UPDATE inventory
       SET available_qty = available_qty - ?,
           reserved_qty = reserved_qty + ?,
           updated_at = ?
       WHERE product_id = ? AND available_qty >= ?`,
    )
    .bind(params.quantity, params.quantity, now, params.productId, params.quantity)
    .run();

  if ((deductRes.meta?.changes ?? 0) !== 1) {
    throw new AppError(409, 'INSUFFICIENT_STOCK', 'Requested quantity exceeds available stock.');
  }

  const reservationId = `res_${generateRandomHex(8)}`;
  const movementId = `mov_${generateRandomHex(8)}`;

  try {
    await db.batch([
      db
        .prepare(
          `INSERT INTO inventory_reservations (id, product_id, order_id, quantity, status, expires_at, created_at)
           VALUES (?, ?, ?, ?, 'active', ?, ?)`,
        )
        .bind(reservationId, params.productId, params.orderId, params.quantity, expiresAt, now),
      db
        .prepare(
          `INSERT INTO stock_movements (id, product_id, order_id, delta, movement_type, reason, actor_id, created_at)
           VALUES (?, ?, ?, ?, 'reserve', 'Checkout reservation', 'system', ?)`,
        )
        .bind(movementId, params.productId, params.orderId, -params.quantity, now),
    ]);
  } catch (error) {
    await db
      .prepare(
        `UPDATE inventory
         SET available_qty = available_qty + ?,
             reserved_qty = MAX(0, reserved_qty - ?),
             updated_at = ?
         WHERE product_id = ?`,
      )
      .bind(params.quantity, params.quantity, nowIso(), params.productId)
      .run();
    throw error;
  }
}

export async function commitReservationRepo(db: D1Database, orderId: string): Promise<void> {
  const row = await db
    .prepare(
      `SELECT id, product_id, order_id, quantity, status
       FROM inventory_reservations
       WHERE order_id = ?`,
    )
    .bind(orderId)
    .first<ReservationRow>();

  if (!row || row.status === 'committed') {
    return;
  }

  if (row.status !== 'active') {
    throw new AppError(
      409,
      'RESERVATION_NOT_ACTIVE',
      `Cannot commit reservation in status ${row.status}.`,
    );
  }

  const now = nowIso();
  const updateRes = await db
    .prepare(
      `UPDATE inventory_reservations
       SET status = 'committed'
       WHERE id = ? AND status = 'active'`,
    )
    .bind(row.id)
    .run();

  if ((updateRes.meta?.changes ?? 0) === 1) {
    await db.batch([
      db
        .prepare(
          `UPDATE inventory
           SET reserved_qty = MAX(0, reserved_qty - ?),
               updated_at = ?
           WHERE product_id = ?`,
        )
        .bind(row.quantity, now, row.product_id),
      db
        .prepare(
          `INSERT INTO stock_movements (id, product_id, order_id, delta, movement_type, reason, actor_id, created_at)
           VALUES (?, ?, ?, ?, 'commit', 'Payment verified commit', 'system', ?)`,
        )
        .bind(`mov_${generateRandomHex(8)}`, row.product_id, row.order_id, -row.quantity, now),
    ]);
  }
}

export async function releaseReservationRepo(
  db: D1Database,
  orderId: string,
  reason: string,
): Promise<void> {
  const row = await db
    .prepare(
      `SELECT id, product_id, order_id, quantity, status
       FROM inventory_reservations
       WHERE order_id = ?`,
    )
    .bind(orderId)
    .first<ReservationRow>();

  if (!row || row.status !== 'active') {
    return;
  }

  const now = nowIso();
  const updateRes = await db
    .prepare(
      `UPDATE inventory_reservations
       SET status = 'released'
       WHERE id = ? AND status = 'active'`,
    )
    .bind(row.id)
    .run();

  if ((updateRes.meta?.changes ?? 0) === 1) {
    await db.batch([
      db
        .prepare(
          `UPDATE inventory
           SET available_qty = available_qty + ?,
               reserved_qty = MAX(0, reserved_qty - ?),
               updated_at = ?
           WHERE product_id = ?`,
        )
        .bind(row.quantity, row.quantity, now, row.product_id),
      db
        .prepare(
          `INSERT INTO stock_movements (id, product_id, order_id, delta, movement_type, reason, actor_id, created_at)
           VALUES (?, ?, ?, ?, 'release', ?, 'system', ?)`,
        )
        .bind(`mov_${generateRandomHex(8)}`, row.product_id, row.order_id, row.quantity, reason, now),
    ]);
  }
}

export async function adjustStockRepo(
  db: D1Database,
  params: { productId: string; delta: number; reason: string; actorId: string },
): Promise<{ availableQty: number }> {
  if (!Number.isInteger(params.delta) || params.delta === 0) {
    throw new AppError(400, 'INVALID_DELTA', 'Stock adjustment delta must be a non-zero integer.');
  }

  const now = nowIso();
  const updateRes = await db
    .prepare(
      `UPDATE inventory
       SET available_qty = available_qty + ?,
           updated_at = ?
       WHERE product_id = ? AND available_qty + ? >= 0`,
    )
    .bind(params.delta, now, params.productId, params.delta)
    .run();

  if ((updateRes.meta?.changes ?? 0) !== 1) {
    throw new AppError(
      409,
      'INVALID_STOCK_ADJUSTMENT',
      'Product inventory not found or adjustment would result in negative stock.',
    );
  }

  await db
    .prepare(
      `INSERT INTO stock_movements (id, product_id, order_id, delta, movement_type, reason, actor_id, created_at)
       VALUES (?, ?, NULL, ?, 'admin_adjustment', ?, ?, ?)`,
    )
    .bind(
      `mov_${generateRandomHex(8)}`,
      params.productId,
      params.delta,
      params.reason,
      params.actorId,
      now,
    )
    .run();

  const inv = await db
    .prepare(`SELECT available_qty FROM inventory WHERE product_id = ?`)
    .bind(params.productId)
    .first<{ available_qty: number }>();

  return { availableQty: inv?.available_qty ?? 0 };
}
