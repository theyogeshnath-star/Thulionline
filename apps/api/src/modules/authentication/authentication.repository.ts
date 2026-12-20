import { nowIso } from '../../lib/crypto';
import type { AdminUserDto } from '@thuli/types';
import type { AdminSessionRecord } from './authentication.types';

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'operator';
  is_active: number;
}

interface SessionJoinRow {
  session_id: string;
  admin_user_id: string;
  csrf_token: string;
  expires_at: string;
  email: string;
  name: string;
  role: 'owner' | 'operator';
}

export async function findActiveAdminByEmail(
  db: D1Database,
  email: string,
): Promise<AdminUserDto | null> {
  const row = await db
    .prepare('SELECT id, email, name, role, is_active FROM admin_users WHERE lower(email) = lower(?) AND is_active = 1 LIMIT 1')
    .bind(email)
    .first<AdminUserRow>();

  if (!row) {
    return null;
  }
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function insertAdminSession(
  db: D1Database,
  params: {
    id: string;
    adminUserId: string;
    sessionTokenHash: string;
    csrfToken: string;
    expiresAt: string;
  },
): Promise<void> {
  await db
    .prepare(
      'INSERT INTO admin_sessions (id, admin_user_id, session_token_hash, csrf_token, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    )
    .bind(params.id, params.adminUserId, params.sessionTokenHash, params.csrfToken, params.expiresAt, nowIso())
    .run();
}

export async function findValidSessionByTokenHash(
  db: D1Database,
  tokenHash: string,
): Promise<AdminSessionRecord | null> {
  const row = await db
    .prepare(
      `SELECT s.id AS session_id, s.admin_user_id, s.csrf_token, s.expires_at,
              u.email, u.name, u.role
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.admin_user_id
       WHERE s.session_token_hash = ? AND u.is_active = 1 AND s.expires_at > ?
       LIMIT 1`,
    )
    .bind(tokenHash, nowIso())
    .first<SessionJoinRow>();

  if (!row) {
    return null;
  }

  return {
    sessionId: row.session_id,
    adminUserId: row.admin_user_id,
    csrfToken: row.csrf_token,
    expiresAt: row.expires_at,
    user: {
      id: row.admin_user_id,
      email: row.email,
      name: row.name,
      role: row.role,
    },
  };
}

export async function deleteSessionByTokenHash(
  db: D1Database,
  tokenHash: string,
): Promise<void> {
  await db.prepare('DELETE FROM admin_sessions WHERE session_token_hash = ?').bind(tokenHash).run();
}

export async function recordAuthAudit(
  db: D1Database,
  action: string,
  actorId: string,
  metadataJson: string,
): Promise<void> {
  await db
    .prepare(
      'INSERT INTO audit_log (id, actor_type, actor_id, action, entity_type, entity_id, metadata_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .bind(`aud_${crypto.randomUUID()}`, 'admin', actorId, action, 'admin_session', actorId, metadataJson, nowIso())
    .run();
}
