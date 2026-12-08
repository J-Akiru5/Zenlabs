import { NextResponse } from 'next/server';
import { pingDatabase } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const ok = await pingDatabase();
    return NextResponse.json({
      ok,
      service: 'zenlabs',
      database: ok ? 'up' : 'down',
      time: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, service: 'zenlabs', database: 'down' },
      { status: 503 }
    );
  }
}
