import type {
  AuditLogEntryDto,
  FulfillmentStatus,
  OrderSummaryDto,
  PaymentMethod,
  PaymentStatus,
} from '@thuli/types';
import { generateRandomHex, nowIso } from '../../lib/crypto';
import { AppError } from '../../lib/errors';

interface OrderJoinedRow {
  id: string;
  order_number: string;
  tracking_token: string;
  subtotal_paise: number;
  shipping_paise: number;
  total_paise: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  created_at: string;
  updated_at: string;
  customer_name: string;
  mobile: string;
  email: string | null;
  address_line: string;
  city: string;
  state: string;
  pin_code: string;
  quantity: number | null;
  unit_price_paise: number | null;
  utr_reference: string | null;
  invoice_number: string | null;
  courier_name: string | null;
  courier_tracking_id: string | null;
  courier_tracking_url: string | null;
}

function mapOrderRow(row: OrderJoinedRow): OrderSummaryDto {
  return {
    orderId: row.order_number,
    trackingToken: row.tracking_token,
    customerName: row.customer_name,
    mobile: row.mobile,
    ...(row.email ? { email: row.email } : {}),
    addressLine: row.address_line,
    city: row.city,
    state: row.state,
    pinCode: row.pin_code,
    quantity: row.quantity ?? 1,
    unitPricePaise: row.unit_price_paise ?? row.subtotal_paise,
    subtotalPaise: row.subtotal_paise,
    shippingPaise: row.shipping_paise,
    totalPaise: row.total_paise,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    ...(row.utr_reference ? { utrReference: row.utr_reference } : {}),
    ...(row.invoice_number ? { invoiceNumber: row.invoice_number } : {}),
    ...(row.courier_name ? { courierName: row.courier_name } : {}),
    ...(row.courier_tracking_id ? { courierTrackingId: row.courier_tracking_id } : {}),
    ...(row.courier_tracking_url ? { courierTrackingUrl: row.courier_tracking_url } : {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const ORDER_SELECT_SQL = `
  SELECT
    o.id,
    o.order_number,
    o.tracking_token,
    o.subtotal_paise,
    o.shipping_paise,
    o.total_paise,
    o.payment_method,
    o.payment_status,
    o.fulfillment_status,
    o.created_at,
    o.updated_at,
    c.customer_name,
    c.mobile,
    c.email,
    c.address_line,
    c.city,
    c.state,
    c.pin_code,
    COALESCE(oi.bottle_count_snapshot, oi.quantity) AS quantity,
    oi.unit_price_paise,
    (SELECT pa.utr_reference FROM payment_attempts pa WHERE pa.order_id = o.id ORDER BY pa.created_at DESC LIMIT 1) AS utr_reference,
    inv.invoice_number,
    s.courier_name,
    s.courier_tracking_id,
    s.courier_tracking_url
  FROM orders o
  INNER JOIN customer_delivery_details c ON c.order_id = o.id
  LEFT JOIN order_items oi ON oi.order_id = o.id
  LEFT JOIN invoices inv ON inv.order_id = o.id
  LEFT JOIN shipments s ON s.order_id = o.id
`;

export async function findOrderInternalIdRepo(
  db: D1Database,
  orderIdOrNumber: string,
): Promise<{ id: string; orderNumber: string } | null> {
  const row = await db
    .prepare(`SELECT id, order_number FROM orders WHERE id = ? OR order_number = ? LIMIT 1`)
    .bind(orderIdOrNumber, orderIdOrNumber)
    .first<{ id: string; order_number: string }>();
  return row ? { id: row.id, orderNumber: row.order_number } : null;
}

export async function findOrderByIdempotencyKeyRepo(
  db: D1Database,
  idempotencyKey: string,
): Promise<OrderSummaryDto | null> {
  const row = await db
    .prepare(`${ORDER_SELECT_SQL} WHERE o.idempotency_key = ? LIMIT 1`)
    .bind(idempotencyKey)
    .first<OrderJoinedRow>();
  return row ? mapOrderRow(row) : null;
}

export async function findOrderSummaryRepo(
  db: D1Database,
  orderIdOrNumber: string,
): Promise<OrderSummaryDto | null> {
  const row = await db
    .prepare(`${ORDER_SELECT_SQL} WHERE o.id = ? OR o.order_number = ? LIMIT 1`)
    .bind(orderIdOrNumber, orderIdOrNumber)
    .first<OrderJoinedRow>();
  return row ? mapOrderRow(row) : null;
}

export async function insertOrderGraphRepo(
  db: D1Database,
  params: {
    id: string;
    orderNumber: string;
    trackingToken: string;
    idempotencyKey: string | null;
    lines: ReadonlyArray<{
      bundleId: string;
      bundleName: string;
      productId: string;
      volumeMlPerBottle: number;
      bundleQuantity: number;
      totalBottles: number;
      unitBundlePricePaise: number;
      lineTotalPaise: number;
    }>;
    totalBottles: number;
    subtotalPaise: number;
    shippingPaise: number;
    totalPaise: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    utrReference: string | null;
    customerName: string;
    mobile: string;
    email: string | null;
    addressLine: string;
    city: string;
    state: string;
    pinCode: string;
    whatsAppConsent: boolean;
  },
): Promise<void> {
  const now = nowIso();
  const attemptStatus =
    params.paymentMethod === 'direct_upi' ? 'awaiting_verification' : 'initiated';

  const itemStatements = params.lines.map((line) =>
    db
      .prepare(
        `INSERT INTO order_items (
          id, order_id, product_id, bundle_id, product_name_snapshot, volume_ml_snapshot,
          unit_price_paise, quantity, bottle_count_snapshot, line_total_paise
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        `oi_${generateRandomHex(8)}`,
        params.id,
        line.productId,
        line.bundleId,
        line.bundleName,
        line.volumeMlPerBottle,
        line.unitBundlePricePaise,
        line.bundleQuantity,
        line.totalBottles,
        line.lineTotalPaise,
      ),
  );

  await db.batch([
    db
      .prepare(
        `INSERT INTO orders (
          id, order_number, tracking_token, idempotency_key,
          subtotal_paise, shipping_paise, total_paise,
          payment_method, payment_status, fulfillment_status,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      )
      .bind(
        params.id,
        params.orderNumber,
        params.trackingToken,
        params.idempotencyKey,
        params.subtotalPaise,
        params.shippingPaise,
        params.totalPaise,
        params.paymentMethod,
        params.paymentStatus,
        now,
        now,
      ),
    db
      .prepare(
        `INSERT INTO customer_delivery_details (
          order_id, customer_name, mobile, email, address_line, city, state, pin_code, whatsapp_consent
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        params.id,
        params.customerName,
        params.mobile,
        params.email,
        params.addressLine,
        params.city,
        params.state,
        params.pinCode,
        params.whatsAppConsent ? 1 : 0,
      ),
    ...itemStatements,
    db
      .prepare(
        `INSERT INTO payment_attempts (
          id, order_id, method, provider, amount_paise, status,
          provider_order_id, utr_reference, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`,
      )
      .bind(
        `pay_${generateRandomHex(8)}`,
        params.id,
        params.paymentMethod,
        params.paymentMethod === 'paytm_gateway' ? 'paytm_mock' : 'direct_upi',
        params.totalPaise,
        attemptStatus,
        params.utrReference,
        now,
        now,
      ),
    db
      .prepare(
        `INSERT INTO tracking_events (id, order_id, status, note, created_at)
         VALUES (?, ?, 'order_created', ?, ?)`,
      )
      .bind(
        `trk_evt_${generateRandomHex(8)}`,
        params.id,
        params.paymentMethod === 'direct_upi'
          ? 'Order placed; awaiting UPI verification.'
          : 'Order placed; awaiting online payment.',
        now,
      ),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, 'customer', NULL, 'order.created', 'order', ?, ?, ?)`,
      )
      .bind(
        `aud_${generateRandomHex(8)}`,
        params.id,
        JSON.stringify({ totalBottles: params.totalBottles, totalPaise: params.totalPaise }),
        now,
      ),
  ]);
}

export async function deleteOrderOnReservationFailureRepo(
  db: D1Database,
  orderId: string,
): Promise<void> {
  await db.prepare(`DELETE FROM orders WHERE id = ?`).bind(orderId).run();
}

export async function listAdminOrdersRepo(
  db: D1Database,
  filters?: { paymentStatus?: string; fulfillmentStatus?: string },
): Promise<OrderSummaryDto[]> {
  const conditions: string[] = [];
  const bindings: unknown[] = [];

  if (filters?.paymentStatus) {
    conditions.push('o.payment_status = ?');
    bindings.push(filters.paymentStatus);
  }
  if (filters?.fulfillmentStatus) {
    conditions.push('o.fulfillment_status = ?');
    bindings.push(filters.fulfillmentStatus);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `${ORDER_SELECT_SQL} ${whereClause} ORDER BY o.created_at DESC LIMIT 100`;

  const result = await db
    .prepare(sql)
    .bind(...bindings)
    .all<OrderJoinedRow>();

  return (result.results ?? []).map(mapOrderRow);
}

export async function markPaymentVerifiedRepo(
  db: D1Database,
  params: { orderId: string; orderNumber: string; actorType: 'system' | 'admin'; actorId: string },
): Promise<void> {
  const now = nowIso();
  const invoiceNumber = `INV-THULI-${params.orderNumber.replace('AA-', '')}`;

  await db.batch([
    db
      .prepare(
        `UPDATE orders
         SET payment_status = 'paid_verified', updated_at = ?
         WHERE id = ?`,
      )
      .bind(now, params.orderId),
    db
      .prepare(
        `UPDATE payment_attempts
         SET status = 'paid_verified', updated_at = ?
         WHERE order_id = ?`,
      )
      .bind(now, params.orderId),
    db
      .prepare(
        `INSERT OR IGNORE INTO invoices (id, order_id, invoice_number, snapshot_json, issued_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .bind(
        `inv_${generateRandomHex(8)}`,
        params.orderId,
        invoiceNumber,
        JSON.stringify({ orderNumber: params.orderNumber, issuedAt: now }),
        now,
      ),
    db
      .prepare(
        `INSERT INTO tracking_events (id, order_id, status, note, created_at)
         VALUES (?, ?, 'payment_verified', 'Payment verified and invoice issued.', ?)`,
      )
      .bind(`trk_evt_${generateRandomHex(8)}`, params.orderId, now),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, ?, ?, 'order.payment_verified', 'order', ?, '{}', ?)`,
      )
      .bind(`aud_${generateRandomHex(8)}`, params.actorType, params.actorId, params.orderId, now),
  ]);
}

export async function markPaymentFailedRepo(
  db: D1Database,
  params: { orderId: string; actorId: string },
): Promise<void> {
  const now = nowIso();
  await db.batch([
    db
      .prepare(
        `UPDATE orders
         SET payment_status = 'failed', fulfillment_status = 'cancelled', updated_at = ?
         WHERE id = ?`,
      )
      .bind(now, params.orderId),
    db
      .prepare(
        `UPDATE payment_attempts
         SET status = 'failed', updated_at = ?
         WHERE order_id = ?`,
      )
      .bind(now, params.orderId),
    db
      .prepare(
        `INSERT INTO tracking_events (id, order_id, status, note, created_at)
         VALUES (?, ?, 'payment_failed', 'Payment failed; reserved stock released.', ?)`,
      )
      .bind(`trk_evt_${generateRandomHex(8)}`, params.orderId, now),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, 'system', ?, 'order.payment_failed', 'order', ?, '{}', ?)`,
      )
      .bind(`aud_${generateRandomHex(8)}`, params.actorId, params.orderId, now),
  ]);
}

export async function updateUtrReferenceRepo(
  db: D1Database,
  params: { orderId: string; utrReference: string },
): Promise<void> {
  const now = nowIso();
  await db
    .prepare(
      `UPDATE payment_attempts
       SET utr_reference = ?, updated_at = ?
       WHERE order_id = ?`,
    )
    .bind(params.utrReference, now, params.orderId)
    .run();
}

export async function packOrderRepo(
  db: D1Database,
  params: { orderId: string; actorId: string },
): Promise<void> {
  const now = nowIso();
  const res = await db
    .prepare(
      `UPDATE orders
       SET fulfillment_status = 'packed', updated_at = ?
       WHERE id = ? AND payment_status = 'paid_verified' AND fulfillment_status = 'pending'`,
    )
    .bind(now, params.orderId)
    .run();

  if ((res.meta?.changes ?? 0) !== 1) {
    throw new AppError(
      409,
      'INVALID_ORDER_TRANSITION',
      'Order must be paid_verified and pending before packing.',
    );
  }

  await db.batch([
    db
      .prepare(
        `INSERT INTO tracking_events (id, order_id, status, note, created_at)
         VALUES (?, ?, 'packed', 'Parcel packed and ready for courier pickup.', ?)`,
      )
      .bind(`trk_evt_${generateRandomHex(8)}`, params.orderId, now),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, 'admin', ?, 'order.packed', 'order', ?, '{}', ?)`,
      )
      .bind(`aud_${generateRandomHex(8)}`, params.actorId, params.orderId, now),
  ]);
}

export async function dispatchOrderRepo(
  db: D1Database,
  params: {
    orderId: string;
    courierName: string;
    courierTrackingId: string;
    courierTrackingUrl: string | null;
    actorId: string;
  },
): Promise<void> {
  const now = nowIso();
  const res = await db
    .prepare(
      `UPDATE orders
       SET fulfillment_status = 'dispatched', updated_at = ?
       WHERE id = ? AND payment_status = 'paid_verified' AND fulfillment_status IN ('pending', 'packed')`,
    )
    .bind(now, params.orderId)
    .run();

  if ((res.meta?.changes ?? 0) !== 1) {
    throw new AppError(
      409,
      'INVALID_ORDER_TRANSITION',
      'Order must be paid_verified and pending or packed before dispatch.',
    );
  }

  await db.batch([
    db
      .prepare(
        `INSERT OR REPLACE INTO shipments (
          id, order_id, courier_name, courier_tracking_id, courier_tracking_url, dispatched_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        `shp_${generateRandomHex(8)}`,
        params.orderId,
        params.courierName,
        params.courierTrackingId,
        params.courierTrackingUrl,
        now,
        now,
      ),
    db
      .prepare(
        `INSERT INTO tracking_events (id, order_id, status, note, created_at)
         VALUES (?, ?, 'dispatched', ?, ?)`,
      )
      .bind(
        `trk_evt_${generateRandomHex(8)}`,
        params.orderId,
        `Dispatched via ${params.courierName} (${params.courierTrackingId}).`,
        now,
      ),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, 'admin', ?, 'order.dispatched', 'order', ?, ?, ?)`,
      )
      .bind(
        `aud_${generateRandomHex(8)}`,
        params.actorId,
        params.orderId,
        JSON.stringify({
          courierName: params.courierName,
          courierTrackingId: params.courierTrackingId,
        }),
        now,
      ),
  ]);
}

export async function cancelOrderRepo(
  db: D1Database,
  params: { orderId: string; reason: string; actorId: string },
): Promise<void> {
  const now = nowIso();
  const res = await db
    .prepare(
      `UPDATE orders
       SET fulfillment_status = 'cancelled', updated_at = ?
       WHERE id = ? AND fulfillment_status IN ('pending', 'packed')`,
    )
    .bind(now, params.orderId)
    .run();

  if ((res.meta?.changes ?? 0) !== 1) {
    throw new AppError(
      409,
      'INVALID_ORDER_TRANSITION',
      'Only pending or packed orders can be cancelled.',
    );
  }

  await db.batch([
    db
      .prepare(
        `INSERT INTO tracking_events (id, order_id, status, note, created_at)
         VALUES (?, ?, 'cancelled', ?, ?)`,
      )
      .bind(`trk_evt_${generateRandomHex(8)}`, params.orderId, `Cancelled: ${params.reason}`, now),
    db
      .prepare(
        `INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, 'admin', ?, 'order.cancelled', 'order', ?, ?, ?)`,
      )
      .bind(
        `aud_${generateRandomHex(8)}`,
        params.actorId,
        params.orderId,
        JSON.stringify({ reason: params.reason }),
        now,
      ),
  ]);
}

export async function listAuditLogRepo(db: D1Database): Promise<AuditLogEntryDto[]> {
  const { results } = await db
    .prepare(
      `SELECT id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at
       FROM audit_log
       ORDER BY created_at DESC
       LIMIT 100`,
    )
    .all<{
      id: string;
      actor_type: string;
      actor_id: string | null;
      action: string;
      entity_type: string;
      entity_id: string;
      metadata_json: string;
      created_at: string;
    }>();

  return results.map((r) => ({
    id: r.id,
    actorType: r.actor_type,
    actorId: r.actor_id,
    action: r.action,
    entityType: r.entity_type,
    entityId: r.entity_id,
    metadataJson: r.metadata_json,
    createdAt: r.created_at,
  }));
}
