import type { PublicTrackingDto } from '@thuli/types';
import { AppError } from '../../lib/errors';
import { findPublicTrackingByTokenRepo } from './tracking.repository';

export async function getPublicTrackingByToken(
  db: D1Database,
  token: string,
): Promise<PublicTrackingDto> {
  const trimmed = token.trim();
  if (trimmed.length < 8) {
    throw new AppError(400, 'INVALID_TRACKING_TOKEN', 'Enter a valid tracking token.');
  }

  const record = await findPublicTrackingByTokenRepo(db, trimmed);
  if (!record) {
    throw new AppError(404, 'TRACKING_NOT_FOUND', 'No order found for this tracking token.');
  }

  return record;
}
