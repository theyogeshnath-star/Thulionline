import {
  adjustStockRepo,
  commitReservationRepo,
  releaseExpiredReservationsRepo,
  releaseReservationRepo,
  reserveStockAtomicRepo,
} from './inventory.repository';

export async function reserveStockAtomic(
  db: D1Database,
  params: { productId: string; orderId: string; quantity: number; ttlMinutes?: number },
): Promise<void> {
  await releaseExpiredReservationsRepo(db);
  await reserveStockAtomicRepo(db, params);
}

export async function commitReservation(db: D1Database, orderId: string): Promise<void> {
  await commitReservationRepo(db, orderId);
}

export async function releaseReservation(
  db: D1Database,
  orderId: string,
  reason: string,
): Promise<void> {
  await releaseReservationRepo(db, orderId, reason);
}

export async function adjustStock(
  db: D1Database,
  params: { productId: string; delta: number; reason: string; actorId: string },
): Promise<{ availableQty: number }> {
  return adjustStockRepo(db, params);
}
