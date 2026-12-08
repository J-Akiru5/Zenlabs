import { NextRequest, NextResponse } from 'next/server';
import { hashToken, SESSION_COOKIE } from '@/lib/auth';
import { query } from '@/lib/db';
import { clientIp, currentUser, jsonError, readJson } from '@/lib/api';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const MIN_LENGTH = 10;

export async function POST(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const body = await readJson(req);
  if (!body) return jsonError(400, 'Expected a JSON object body');

  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  const revokeOthers = body.revokeOthers !== false;

  const errors: Record<string, string> = {};
  if (!currentPassword) errors.currentPassword = 'Enter your current password.';
  if (!newPassword) errors.newPassword = 'Enter a new password.';
  else if (newPassword.length < MIN_LENGTH) {
    errors.newPassword = `Use at least ${MIN_LENGTH} characters.`;
  } else if (newPassword.length > 200) {
    errors.newPassword = 'Password is too long.';
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'Choose a password different from the current one.';
  }
  if (Object.keys(errors).length > 0) {
    return jsonError(422, 'Please correct the highlighted fields.', errors);
  }

  try {
    const { rows } = await query<{ ok: number }>(
      `SELECT 1 AS ok
         FROM app_user
        WHERE id = $1::uuid
          AND is_active
          AND password_hash = crypt($2, password_hash)`,
      [user.id, currentPassword]
    );

    if (rows.length === 0) {
      await recordAudit({
        action: 'admin.password.change_failed',
        entity: 'app_user',
        entityId: user.id,
        actorId: user.id,
        actorEmail: user.email,
        ip: clientIp(req),
        userAgent: req.headers.get('user-agent'),
        metadata: { reason: 'wrong_current_password' },
      });
      return jsonError(403, 'Current password is incorrect.');
    }

    await query(
      `UPDATE app_user
          SET password_hash = crypt($1, gen_salt('bf', 12))
        WHERE id = $2::uuid`,
      [newPassword, user.id]
    );

    let revoked = 0;
    if (revokeOthers) {
      const token = req.cookies.get(SESSION_COOKIE)?.value;
      const result = await query(
        `DELETE FROM admin_session
          WHERE user_id = $1::uuid
            AND ($2::text IS NULL OR token_hash <> $2)`,
        [user.id, token ? hashToken(token) : null]
      );
      revoked = result.rowCount ?? 0;
    }

    await recordAudit({
      action: 'admin.password.changed',
      entity: 'app_user',
      entityId: user.id,
      actorId: user.id,
      actorEmail: user.email,
      ip: clientIp(req),
      userAgent: req.headers.get('user-agent'),
      metadata: { revokedSessions: revoked },
    });

    return NextResponse.json({ ok: true, revokedSessions: revoked });
  } catch {
    return jsonError(503, 'Could not change the password.');
  }
}
