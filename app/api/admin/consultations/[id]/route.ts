import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { asOptionalString, currentUser, jsonError, readJson } from '@/lib/api';

export const dynamic = 'force-dynamic';

const STATUSES = ['new', 'contacted', 'qualified', 'archived'] as const;
type Status = (typeof STATUSES)[number];

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdatedRow {
  id: string;
  status: string;
  handled_at: string | null;
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return jsonError(400, 'Invalid consultation id');
  }

  const body = await readJson(req);
  if (!body) return jsonError(400, 'Expected a JSON object body');

  const status = asOptionalString(body.status, 20) as Status | null;
  if (!status || !STATUSES.includes(status)) {
    return jsonError(422, `status must be one of: ${STATUSES.join(', ')}`);
  }

  try {
    const { rows } = await query<UpdatedRow>(
      `UPDATE consultation
          SET status = $1::consultation_status,
              handled_at = CASE WHEN $1 = 'new' THEN NULL ELSE COALESCE(handled_at, now()) END,
              handled_by = CASE WHEN $1 = 'new' THEN NULL ELSE COALESCE(handled_by, $2::uuid) END
        WHERE id = $3::uuid
        RETURNING id, status::text AS status, handled_at`,
      [status, user.id, id]
    );

    const row = rows[0];
    if (!row) return jsonError(404, 'Consultation not found');

    return NextResponse.json({ id: row.id, status: row.status, handledAt: row.handled_at });
  } catch {
    return jsonError(503, 'Could not update the consultation');
  }
}
