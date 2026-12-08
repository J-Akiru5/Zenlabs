import { NextRequest, NextResponse } from 'next/server';
import { currentUser, jsonError } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  return NextResponse.json({ user });
}
