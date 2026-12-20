import type { FulfillmentStatus, PaymentStatus, PublicTrackingDto } from '@thuli/types';

interface PublicTrackingRow {
  order_number: string;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  courier_name: string | null;
  courier_tracking_id: string | null;
  courier_tracking_url: string | null;
  updated_at: string;
}

export async function findPublicTrackingByTokenRepo(
  db: D1Database,
  token: string,
): Promise<PublicTrackingDto | null> {
  const row = await db
    .prepare(
      `SELECT
         o.order_number,
         o.payment_status,
         o.fulfillment_status,
         s.courier_name,
         s.courier_tracking_id,
         s.courier_tracking_url,
         o.updated_at
       FROM orders o
       LEFT JOIN shipments s ON s.order_id = o.id
       WHERE o.tracking_token = ?
       LIMIT 1`,
    )
    .bind(token)
    .first<PublicTrackingRow>();

  if (!row) {
    return null;
  }

  return {
    orderId: row.order_number,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    ...(row.courier_name ? { courierName: row.courier_name } : {}),
    ...(row.courier_tracking_id ? { courierTrackingId: row.courier_tracking_id } : {}),
    ...(row.courier_tracking_url ? { courierTrackingUrl: row.courier_tracking_url } : {}),
    updatedAt: row.updated_at,
  };
}
