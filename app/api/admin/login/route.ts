import { NextRequest, NextResponse } from 'next/server';
import { createSession, purgeExpiredSessions, SESSION_COOKIE, verifyCredentials } from '@/lib/auth';
import { asEmail, clientIp, jsonError, rateLimit, readJson } from '@/lib/api';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const ip = clientIp(req);

  if (!rateLimit(`login:${ip ?? 'unknown'}`, 10, 15 * 60 * 1000)) {
    return jsonError(429, 'Too many attempts. Please wait a few minutes.');
  }

  const body = await readJson(req);
  if (!body) return jsonError(400, 'Expected a JSON object body');

  const email = asEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : null;

  if (!email || !password || password.length > 200) {
    return jsonError(422, 'Email and password are required.');
  }

  try {
    const user = await verifyCredentials(email, password);

    if (!user) {
      await recordAudit({
        action: 'admin.login.failed',
        entity: 'app_user',
        actorEmail: email,
        ip,
        userAgent: req.headers.get('user-agent'),
        metadata: { reason: 'invalid_credentials' },
      });
      return jsonError(401, 'Invalid email or password.');
    }

    await purgeExpiredSessions();

    const { token, expiresAt } = await createSession(user.id, {
      ip,
      userAgent: req.headers.get('user-agent')?.slice(0, 500) ?? null,
    });

    await recordAudit({
      action: 'admin.login',
      entity: 'admin_session',
      actorId: user.id,
      actorEmail: user.email,
      ip,
      userAgent: req.headers.get('user-agent'),
    });

    const res = NextResponse.json({ user });
    res.cookies.set({
      name: SESSION_COOKIE,
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      expires: expiresAt,
    });

    return res;
  } catch {
    return jsonError(503, 'Login is temporarily unavailable.');
  }
}
