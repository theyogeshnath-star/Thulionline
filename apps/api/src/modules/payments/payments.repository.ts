import { generateRandomHex, nowIso } from '../../lib/crypto';

export async function recordPaymentEventIfNewRepo(
  db: D1Database,
  params: {
    orderId: string;
    providerEventId: string;
    eventType: string;
    payloadJson: string;
  },
): Promise<boolean> {
  const res = await db
    .prepare(
      `INSERT OR IGNORE INTO payment_events (id, order_id, provider_event_id, event_type, payload_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      `pevt_${generateRandomHex(8)}`,
      params.orderId,
      params.providerEventId,
      params.eventType,
      params.payloadJson,
      nowIso(),
    )
    .run();

  return (res.meta?.changes ?? 0) === 1;
}

export async function findOrderInternalIdForPaymentRepo(
  db: D1Database,
  orderIdOrNumber: string,
): Promise<string | null> {
  const row = await db
    .prepare(`SELECT id FROM orders WHERE id = ? OR order_number = ? LIMIT 1`)
    .bind(orderIdOrNumber, orderIdOrNumber)
    .first<{ id: string }>();
  return row?.id ?? null;
}
