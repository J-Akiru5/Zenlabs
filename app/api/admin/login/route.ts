import { NextRequest, NextResponse } from 'next/server';
import { createSession, purgeExpiredSessions, SESSION_COOKIE, verifyCredentials } from '@/lib/auth';
import { asEmail, clientIp, jsonError, rateLimit, readJson } from '@/lib/api';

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
    if (!user) return jsonError(401, 'Invalid email or password.');

    await purgeExpiredSessions();

    const { token, expiresAt } = await createSession(user.id, {
      ip,
      userAgent: req.headers.get('user-agent')?.slice(0, 500) ?? null,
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
