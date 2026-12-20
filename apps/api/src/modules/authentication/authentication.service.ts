import type { AdminSessionDto, AdminUserDto } from '@thuli/types';
import type { ValidatedWorkerEnv } from '../../config/env';
import { addMinutesIso, generateRandomHex, sha256Hex } from '../../lib/crypto';
import { AppError } from '../../lib/errors';
import {
  deleteSessionByTokenHash,
  findActiveAdminByEmail,
  findValidSessionByTokenHash,
  insertAdminSession,
  recordAuthAudit,
} from './authentication.repository';

export const ADMIN_SESSION_COOKIE = 'thuli_admin_session';

export function parseCookieValue(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) {
    return null;
  }
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

export async function devLogin(
  db: D1Database,
  envConfig: ValidatedWorkerEnv,
  email: string,
): Promise<{ sessionToken: string; user: AdminUserDto; csrfToken: string }> {
  if (envConfig.appEnv !== 'local' || !envConfig.allowSyntheticAuth) {
    throw new AppError(
      403,
      'SYNTHETIC_AUTH_FORBIDDEN',
      'Synthetic dev login is strictly disabled outside local development.',
    );
  }

  const user = await findActiveAdminByEmail(db, email);
  if (!user) {
    throw new AppError(403, 'ADMIN_NOT_ALLOWLISTED', 'Admin identity is not allow-listed.');
  }

  const sessionToken = generateRandomHex(32);
  const tokenHash = await sha256Hex(sessionToken);
  const csrfToken = generateRandomHex(24);
  const expiresAt = addMinutesIso(60 * 8);

  await insertAdminSession(db, {
    id: `sess_${crypto.randomUUID()}`,
    adminUserId: user.id,
    sessionTokenHash: tokenHash,
    csrfToken,
    expiresAt,
  });

  await recordAuthAudit(db, 'admin_dev_login', user.id, JSON.stringify({ env: envConfig.appEnv }));

  return { sessionToken, user, csrfToken };
}

export async function getSessionFromCookie(
  db: D1Database,
  cookieHeader: string | undefined,
): Promise<AdminSessionDto> {
  const token = parseCookieValue(cookieHeader, ADMIN_SESSION_COOKIE);
  if (!token) {
    return { authenticated: false, user: null, csrfToken: null };
  }
  const tokenHash = await sha256Hex(token);
  const session = await findValidSessionByTokenHash(db, tokenHash);
  if (!session) {
    return { authenticated: false, user: null, csrfToken: null };
  }
  return {
    authenticated: true,
    user: session.user,
    csrfToken: session.csrfToken,
  };
}

export async function logoutSession(
  db: D1Database,
  cookieHeader: string | undefined,
): Promise<void> {
  const token = parseCookieValue(cookieHeader, ADMIN_SESSION_COOKIE);
  if (!token) {
    return;
  }
  const tokenHash = await sha256Hex(token);
  await deleteSessionByTokenHash(db, tokenHash);
}
