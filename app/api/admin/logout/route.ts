import { NextRequest, NextResponse } from 'next/server';
import { destroySession, SESSION_COOKIE } from '@/lib/auth';
import { clientIp, currentUser } from '@/lib/api';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const user = await currentUser(req);

  try {
    await destroySession(token);
  } catch {
    // Clearing the cookie below is enough for the client to be logged out.
  }

  if (user) {
    await recordAudit({
      action: 'admin.logout',
      entity: 'admin_session',
      actorId: user.id,
      actorEmail: user.email,
      ip: clientIp(req),
      userAgent: req.headers.get('user-agent'),
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  return res;
}
