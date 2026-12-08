import { createHash, randomBytes } from 'node:crypto';
import { query } from './db';

export const SESSION_COOKIE = 'zenlabs_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionUser {
  id: string;
  email: string;
  role: string;
  fullName: string | null;
}

export interface SessionMeta {
  ip?: string | null;
  userAgent?: string | null;
}

interface UserRow {
  id: string;
  email: string;
  role: string;
  full_name: string | null;
}

function newToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Verifies an email/password pair against app_user using the bcrypt hash. */
export async function verifyCredentials(
  email: string,
  password: string
): Promise<SessionUser | null> {
  const { rows } = await query<UserRow>(
    `SELECT id, email::text AS email, role::text AS role, full_name
       FROM app_user
      WHERE email = $1
        AND is_active
        AND password_hash = crypt($2, password_hash)
      LIMIT 1`,
    [email, password]
  );

  const row = rows[0];
  if (!row) return null;

  await query('UPDATE app_user SET last_login_at = now() WHERE id = $1', [row.id]);

  return { id: row.id, email: row.email, role: row.role, fullName: row.full_name };
}

export async function createSession(
  userId: string,
  meta: SessionMeta = {}
): Promise<{ token: string; expiresAt: Date }> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await query(
    `INSERT INTO admin_session (user_id, token_hash, ip, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [userId, hashToken(token), meta.ip ?? null, meta.userAgent ?? null, expiresAt]
  );

  return { token, expiresAt };
}

/** Resolves a raw cookie token to a user, or null when missing/expired. */
export async function getSessionUser(token: string | undefined | null): Promise<SessionUser | null> {
  if (!token) return null;

  const { rows } = await query<UserRow>(
    `SELECT u.id, u.email::text AS email, u.role::text AS role, u.full_name
       FROM admin_session s
       JOIN app_user u ON u.id = s.user_id
      WHERE s.token_hash = $1
        AND s.expires_at > now()
        AND u.is_active
      LIMIT 1`,
    [hashToken(token)]
  );

  const row = rows[0];
  if (!row) return null;

  return { id: row.id, email: row.email, role: row.role, fullName: row.full_name };
}

export async function destroySession(token: string | undefined | null): Promise<void> {
  if (!token) return;
  await query('DELETE FROM admin_session WHERE token_hash = $1', [hashToken(token)]);
}

export async function purgeExpiredSessions(): Promise<void> {
  await query('DELETE FROM admin_session WHERE expires_at < now()');
}
