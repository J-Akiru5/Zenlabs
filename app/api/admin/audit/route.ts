import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { currentUser, jsonError } from '@/lib/api';

export const dynamic = 'force-dynamic';

interface AuditRow {
  id: string;
  actor_email: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  ip: string | null;
  created_at: string;
}

export async function GET(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const params = req.nextUrl.searchParams;
  const action = params.get('action');
  const entity = params.get('entity');
  const limit = Math.min(Math.max(Number(params.get('limit') ?? 100) || 100, 1), 200);
  const offset = Math.max(Number(params.get('offset') ?? 0) || 0, 0);

  try {
    const { rows } = await query<AuditRow>(
      `SELECT id::text AS id, actor_email, action, entity, entity_id, metadata, host(ip) AS ip, created_at
         FROM audit_log
        WHERE ($1::text IS NULL OR action = $1)
          AND ($2::text IS NULL OR entity = $2)
        ORDER BY created_at DESC, id DESC
        LIMIT $3 OFFSET $4`,
      [action, entity, limit, offset]
    );

    const { rows: totals } = await query<{ count: string }>(
      `SELECT count(*)::text AS count
         FROM audit_log
        WHERE ($1::text IS NULL OR action = $1)
          AND ($2::text IS NULL OR entity = $2)`,
      [action, entity]
    );

    return NextResponse.json({
      data: rows.map((row) => ({
        id: row.id,
        actorEmail: row.actor_email,
        action: row.action,
        entity: row.entity,
        entityId: row.entity_id,
        metadata: row.metadata,
        ip: row.ip,
        createdAt: row.created_at,
      })),
      total: Number(totals[0]?.count ?? 0),
      paging: { limit, offset },
    });
  } catch {
    return jsonError(503, 'Could not load the audit log');
  }
}
